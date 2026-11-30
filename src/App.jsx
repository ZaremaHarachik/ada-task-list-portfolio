
import { useEffect, useState } from 'react';
import axios from 'axios';
import TaskList from './components/TaskList.jsx';
import AddTask from './components/AddTask.jsx';
import SelectAll from './components/SelectAll.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import './App.css';

// Backend API URL
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL;

// API requests
const getAllTasksAPI = () => {
  return axios.get(`${API_BASE_URL}/tasks`)
    .then(response => response.data);
};

const addTaskAPI = (newTask) => {
  return axios.post(`${API_BASE_URL}/tasks`, newTask)
    .then(response => response.data);
};

const markCompleteAPI = (id) => {
  return axios.patch(`${API_BASE_URL}/tasks/${id}/mark_complete`);
};

const markIncompleteAPI = (id) => {
  return axios.patch(`${API_BASE_URL}/tasks/${id}/mark_incomplete`);
};

const deleteTaskAPI = (id) => {
  return axios.delete(`${API_BASE_URL}/tasks/${id}`);
};

// Convert backend task data to frontend format
const convertFromAPI = (apiTask) => {
  return {
    ...apiTask,
    complete: !!apiTask.is_complete,
  };
};

const App = () => {
  // Main source of truth for all tasks
  const [tasks, setTasks] = useState([]);

  // Track selected tasks
  const [selectedIds, setSelectedIds] = useState([]);

  // Track delete confirmation dialog
  const [pendingDelete, setPendingDelete] = useState(null);

  // Fetch all tasks from the database
  const getAllTasks = () => {
    return getAllTasksAPI()
      .then(apiTasks => {
        const convertedTasks = apiTasks.map(convertFromAPI);
        setTasks(convertedTasks);
      })
      .catch(error => {
        console.error('Error fetching tasks:', error);
      });
  };

  // Fetch tasks when the app loads
  useEffect(() => {
    getAllTasks();
  }, []);

  // Add a new task
  const handleAddTask = async (newTaskData) => {
    try {
      const createdTask = await addTaskAPI({
        title: newTaskData.title,
        description: newTaskData.description,
      });

      const newTask = convertFromAPI(createdTask);

      setTasks(previousTasks => [
        ...previousTasks,
        newTask,
      ]);
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  // Task counts
  const taskCompleted = tasks.filter(task => task.complete);
  const totalCount = tasks.length;
  const selectedCount = selectedIds.length;

  // Select or deselect an individual task
  const handleToogleSelect = (taskId) => {
    setSelectedIds(prevSelectedIds =>
      prevSelectedIds.includes(taskId)
        ? prevSelectedIds.filter(id => id !== taskId)
        : [...prevSelectedIds, taskId]
    );
  };

  // Select or deselect all tasks
  const handleToogleSelectAll = () => {
    setSelectedIds(prevSelectedIds =>
      prevSelectedIds.length === tasks.length
        ? []
        : tasks.map(task => task.id)
    );
  };

  // Mark selected tasks as complete
  const handleMarkComplete = async () => {
    try {
      const incompleteTasks = tasks.filter(
        task => selectedIds.includes(task.id) && !task.complete
      );

      await Promise.all(
        incompleteTasks.map(task => markCompleteAPI(task.id))
      );

      setTasks(prevTasks =>
        prevTasks.map(task =>
          selectedIds.includes(task.id)
            ? { ...task, complete: true }
            : task
        )
      );

      setSelectedIds([]);
    } catch (error) {
      console.error('Error marking selected tasks complete:', error);
    }
  };

  // Delete selected tasks
  const handleDeleteSelected = async () => {
    try {
      await Promise.all(
        selectedIds.map(id => deleteTaskAPI(id))
      );

      setTasks(prevTasks =>
        prevTasks.filter(task => !selectedIds.includes(task.id))
      );

      setSelectedIds([]);
    } catch (error) {
      console.error('Error deleting selected tasks:', error);
    }
  };

  // Toggle individual task completion
  const handleCompleteTask = async (taskId) => {
    const task = tasks.find(task => task.id === taskId);

    if (!task) return;

    try {
      if (task.complete) {
        await markIncompleteAPI(taskId);
      } else {
        await markCompleteAPI(taskId);
      }

      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === taskId
            ? { ...task, complete: !task.complete }
            : task
        )
      );
    } catch (error) {
      console.error('Error updating task completion:', error);
    }
  };

  // Delete an individual task
  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTaskAPI(taskId);

      setTasks(prevTasks =>
        prevTasks.filter(task => task.id !== taskId)
      );

      setSelectedIds(prevSelectedIds =>
        prevSelectedIds.filter(id => id !== taskId)
      );
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  // Edit an individual task (currently local state only)
  const handleEditTask = (taskId, updateFields) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId
          ? { ...task, ...updateFields }
          : task
      )
    );
  };

  // Open delete confirmation for one task
  const handleRequestDeleteTask = (taskId) => {
    setPendingDelete({ type: 'single', taskId });
  };

  // Open delete confirmation for selected tasks
  const handleRequestDeleteSelected = () => {
    setPendingDelete({ type: 'multiple' });
  };

  // Confirm deletion
  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;

    if (pendingDelete.type === 'single') {
      await handleDeleteTask(pendingDelete.taskId);
    } else if (pendingDelete.type === 'multiple') {
      await handleDeleteSelected();
    }

    setPendingDelete(null);
  };

  // Cancel deletion
  const handleCancelDelete = () => {
    setPendingDelete(null);
  };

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
          {taskCompleted.length} of {tasks.length} completed.
        </p>
      </header>

      <main className="main-content">
        <h1>All Tasks</h1>

        <SelectAll
          totalCount={totalCount}
          selectedCount={selectedCount}
          onToggleSelectAll={handleToogleSelectAll}
          onMarkComplete={handleMarkComplete}
          onDeleteSelected={handleRequestDeleteSelected}
        />

        <TaskList
          tasks={tasks}
          selectedIds={selectedIds}
          onToggleSelect={handleToogleSelect}
          onCompleteTask={handleCompleteTask}
          onDeleteTask={handleRequestDeleteTask}
          onEditTask={handleEditTask}
        />

        <AddTask onAddTask={handleAddTask} />

        <ConfirmDialog
          isOpen={pendingDelete !== null}
          title={dialogTitle}
          message={dialogMessage}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      </main>
    </div>
  );
};

export default App;
