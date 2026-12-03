import { useState } from 'react';
import PropTypes from 'prop-types';

import './Task.css';
import TaskDetails from './TaskDetails';
import EditTask from './EditTask';

const Task = ({
  id,
  title,
  description,
  isComplete,
  selectedIds,
  onToggleSelect,
  onCompleteTask,
  onDeleteTask,
  onEditTask,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const buttonClass = isComplete ? 'tasks__item__toggle--completed' : '';
  const isSelected = selectedIds.includes(id);

  const handleSave = (updateFields) => {
    onEditTask(id, updateFields);
    setIsEditing(false);
  };

  const handleToggleExpand = () => {
    setIsExpanded((prev) => {
      if (prev) setIsEditing(false);
      return !prev;
    });
  };

  return (
    <li>
      <div className="tasks__item">
        <input
          type="checkbox"
          className="tasks__item__select"
          aria-label={`Select ${title}`}
          checked={isSelected}
          onChange={() => onToggleSelect(id)}
        />
        <button
          className={`tasks__item__toggle ${buttonClass}`}
          onClick={() => onCompleteTask(id)}
        >
          {title}
        </button>
        <button
          type="button"
          className="tasks__item__expand button"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Collapse task' : 'Expand task'}
          onClick={handleToggleExpand}
        >
          {isExpanded ? '^' : 'v'}
        </button>
        <button
          type="button"
          className="tasks__item__remove button"
          aria-label={`Delete ${title}`}
          onClick={() => onDeleteTask(id)}
        >
          x
        </button>
      </div>

      {isExpanded &&
        (isEditing ? (
          <EditTask
            title={title}
            description={description}
            onSave={handleSave}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <TaskDetails
            id={id}
            description={description}
            isComplete={isComplete}
            onCompleteTask={onCompleteTask}
            onEdit={() => setIsEditing(true)}
          />
        ))}
    </li>
  );
};

Task.propTypes = {
  id: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired,
  isComplete: PropTypes.bool.isRequired,
  description: PropTypes.string.isRequired,
  selectedIds: PropTypes.arrayOf(PropTypes.number).isRequired,
  onToggleSelect: PropTypes.func.isRequired,
  onCompleteTask: PropTypes.func.isRequired,
  onDeleteTask: PropTypes.func.isRequired,
  onEditTask: PropTypes.func.isRequired,
};

export default Task;
