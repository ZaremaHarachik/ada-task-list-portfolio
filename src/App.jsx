import { useState, useEffect } from 'react';
import axios from 'axios';
import TaskList from './components/TaskList.jsx';
import AddTask from './components/AddTask.jsx';
import SelectAll from './components/SelectAll.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import './App.css';

// Backend API URL
const kBaseUrl = import.meta.env.VITE_API_BASE_URL;

// Convert backend task data to frontend format
const taskApiToJson = task => {
  const {
    description,
    id,
    is_complete: isComplete,
    title,
  } = task;

  return {
    description,
    id,
    isComplete,
    title,
  };
};

// Helper function to get all tasks
const getTasksAsync = () => {
  return axios.get(`${kBaseUrl}/tasks`)
    .then(response => {
      return response.data.map(taskApiToJson);
    })
    .catch(err => {
      console.log(err);
      throw new Error('error fetching tasks');
    });
};

// Helper function to add a task
const addTaskAsync = newTask => {
  return axios.post(`${kBaseUrl}/tasks`, newTask)
    .then(response => {
      return taskApiToJson(response.data.task ?? response.data);
    })
    .catch(err => {
      console.log(err);
      throw new Error('error adding task');
    });
};

// Helper function to update task completion
const updateTaskAsync = (id, markComplete) => {
  const endpoint = markComplete
    ? 'mark_complete'
    : 'mark_incomplete';

  return axios.patch(`${kBaseUrl}/tasks/${id}/${endpoint}`)
    .then(response => {
      return taskApiToJson(response.data.task);
    })
    .catch(err => {
      console.log(err);
      throw new Error(`error updating task ${id}`);
    });
};

// Helper function to delete a task
const deleteTaskAsync = id => {
  return axios.delete(`${kBaseUrl}/tasks/${id}`)
    .catch(err => {
      console.log(err);
      throw new Error(`error deleting task ${id}`);
    });
};

// Helper function to edit a task's title and description
const editTaskAsync = (id, updateFields) => {
  return axios.put(`${kBaseUrl}/tasks/${id}`, updateFields)
    .catch(err => {
      console.log(err);
      throw new Error(`error editing task ${id}`);
    });
};

const App = () => {
  // Initialize task list
  const [tasks, setTasks] = useState([]);

  // Track selected task IDs
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);

  // Track delete confirmation dialog
  const [pendingDelete, setPendingDelete] = useState(null);

  // Refresh tasks from the backend
  const refreshTasks = () => {
    return getTasksAsync()
      .then(tasks => {
        setTasks(tasks);
      })
      .catch(err => {
        console.log(err.message);
      });
  };

  // Fetch tasks when the component mounts
  useEffect(() => {
    refreshTasks();
  }, []);

  // Add a new task
  const addTask = newTaskData => {
    return addTaskAsync({
      title: newTaskData.title,
      description: newTaskData.description,
    })
      .then(newTask => {
        setTasks(oldTasks => [...oldTasks, newTask]);
      })
      .catch(err => {
        console.log(err.message);
      });
  };

  // Select or deselect an individual task
  const toggleTaskSelection = taskId => {
    setSelectedTaskIds(oldSelectedIds =>
      oldSelectedIds.includes(taskId)
        ? oldSelectedIds.filter(id => id !== taskId)
        : [...oldSelectedIds, taskId]
    );
  };

  // Select or deselect all tasks
  const toggleSelectAll = () => {
    setSelectedTaskIds(oldSelectedIds =>
      oldSelectedIds.length === tasks.length
        ? []
        : tasks.map(task => task.id)
    );
  };

  // Mark selected tasks as complete
  const completeSelectedTasks = () => {
    const incompleteTasks = tasks.filter(
      task => selectedTaskIds.includes(task.id) && !task.isComplete
    );

    return Promise.all(
      incompleteTasks.map(task =>
        updateTaskAsync(task.id, true)
      )
    )
      .then(updatedTasks => {
        setTasks(oldTasks =>
          oldTasks.map(task => {
            const updatedTask = updatedTasks.find(
              updatedTask => updatedTask.id === task.id
            );

            return updatedTask || task;
          })
        );

        setSelectedTaskIds([]);
      })
      .catch(err => {
        console.log(err.message);
        refreshTasks();
      });
  };

  // Update an individual task's completion
  const updateTask = taskId => {
    const task = tasks.find(task => task.id === taskId);

    if (!task) {
      return Promise.resolve();
    }

    return updateTaskAsync(taskId, !task.isComplete)
      .then(newTask => {
        setTasks(oldTasks =>
          oldTasks.map(task =>
            task.id === newTask.id ? newTask : task
          )
        );
      })
      .catch(err => {
        console.log(err.message);
      });
  };

  // Delete an individual task
  const deleteTask = taskId => {
    return deleteTaskAsync(taskId)
      .then(() => {
        setTasks(oldTasks =>
          oldTasks.filter(task => task.id !== taskId)
        );

        setSelectedTaskIds(oldSelectedIds =>
          oldSelectedIds.filter(id => id !== taskId)
        );
      })
      .catch(err => {
        console.log(err.message);
      });
  };

  // Delete selected tasks
  const deleteSelectedTasks = () => {
    return Promise.all(
      selectedTaskIds.map(id => deleteTaskAsync(id))
    )
      .then(() => {
        setTasks(oldTasks =>
          oldTasks.filter(
            task => !selectedTaskIds.includes(task.id)
          )
        );

        setSelectedTaskIds([]);
      })
      .catch(err => {
        console.log(err.message);
        refreshTasks();
      });
  };

  // Edit an individual task
  const editTask = (taskId, updateFields) => {
    return editTaskAsync(taskId, updateFields)
      .then(() => {
        setTasks(oldTasks =>
          oldTasks.map(task =>
            task.id === taskId
              ? { ...task, ...updateFields }
              : task
          )
        );
      })
      .catch(err => {
        console.log(err.message);
      });
  };

  // Open delete confirmation for one task
  const requestDeleteTask = taskId => {
    setPendingDelete({
      type: 'single',
      taskId,
    });
  };

  // Open delete confirmation for selected tasks
  const requestDeleteSelected = () => {
    setPendingDelete({
      type: 'multiple',
    });
  };

  // Confirm deletion
  const confirmDelete = () => {
    if (!pendingDelete) {
      return Promise.resolve();
    }

    const deletePromise =
      pendingDelete.type === 'single'
        ? deleteTask(pendingDelete.taskId)
        : deleteSelectedTasks();

    return deletePromise.then(() => {
      setPendingDelete(null);
    });
  };

  // Cancel deletion
  const cancelDelete = () => {
    setPendingDelete(null);
  };

  // Task counts
  const completedTasks = tasks.filter(
    task => task.isComplete
  );

  const totalCount = tasks.length;
  const selectedCount = selectedTaskIds.length;

  // Find task for confirmation dialog
  const taskToBeDeleted =
    pendingDelete?.type === 'single'
      ? tasks.find(task => task.id === pendingDelete.taskId)
      : null;

  const dialogTitle =
    pendingDelete?.type === 'single'
      ? 'Delete this task?'
      : `Delete ${selectedCount} tasks?`;

  const dialogMessage =
    pendingDelete?.type === 'single'
      ? `"${taskToBeDeleted?.title ?? 'This task'}" will be removed. This cannot be undone.`
      : 'The selected tasks will be removed. This cannot be undone.';

  return (
    <div className="App">
      <header className="App-header">
        <h1>Ada&apos;s Task List</h1>
        <p>
          {completedTasks.length} of {totalCount} completed.
        </p>
      </header>

      <main>
        <SelectAll
          totalCount={totalCount}
          selectedCount={selectedCount}
          onToggleSelectAll={toggleSelectAll}
          onMarkComplete={completeSelectedTasks}
          onDeleteSelected={requestDeleteSelected}
        />

        <TaskList
          tasks={tasks}
          selectedIds={selectedTaskIds}
          onToggleSelect={toggleTaskSelection}
          onCompleteTask={updateTask}
          onDeleteTask={requestDeleteTask}
          onEditTask={editTask}
        />

        <AddTask onAddTask={addTask} />

        <ConfirmDialog
          isOpen={pendingDelete !== null}
          title={dialogTitle}
          message={dialogMessage}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      </main>
    </div>
  );
};

export default App;