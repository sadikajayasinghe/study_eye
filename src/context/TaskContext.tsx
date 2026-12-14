import React, {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  cancelTaskNotification,
  scheduleDeadlineNotification,
} from "@/service/notification.service";
import {
  deleteTask,
  getAllMyTask,
  saveTask,
  Task,
  toggleTaskComplete,
  updateTask,
} from "@/service/task.service";

interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  addTask: (
    title: string,
    subject: string,
    description: string,
    dueDate: string
  ) => Promise<void>;
  editTask: (
    id: string,
    title: string,
    subject: string,
    description: string,
    dueDate: string,
    isCompleted: boolean
  ) => Promise<void>;
  toggleComplete: (id: string, currentStatus: boolean) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
}

export const TaskContext = createContext<TaskContextType>({
  tasks: [],
  loading: false,
  error: null,
  fetchTasks: async () => {},
  addTask: async () => {},
  editTask: async () => {},
  toggleComplete: async () => {},
  removeTask: async () => {},
});

export const TaskProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getAllMyTask();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
      setError("Could not load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const loadInitialTasks = async () => {
      try {
        const data = await getAllMyTask();
        if (!cancelled) {
          setTasks(data);
          setError(null);
        }
      } catch (err) {
        console.error("Failed to fetch tasks:", err);
        if (!cancelled) {
          setError("Could not load tasks. Please try again.");
        }
      }
    };

    loadInitialTasks();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addTask = async (
    title: string,
    subject: string,
    description: string,
    dueDate: string
  ) => {
    const created = await saveTask(title, subject, description, dueDate, false);
    setTasks((prev) => [created, ...prev]);
    await scheduleDeadlineNotification(
      created.id,
      created.title,
      created.subject,
      created.dueDate
    );
  };

  const editTask = async (
    id: string,
    title: string,
    subject: string,
    description: string,
    dueDate: string,
    isCompleted: boolean
  ) => {
    await updateTask(id, title, subject, description, dueDate, isCompleted);
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: title.trim(),
              subject: subject.trim(),
              description: description.trim(),
              dueDate: dueDate.trim(),
              isCompleted,
            }
          : item
      )
    );

    if (isCompleted) {
      await cancelTaskNotification(id);
    } else {
      await scheduleDeadlineNotification(id, title.trim(), subject.trim(), dueDate.trim());
    }
  };

  const toggleComplete = async (id: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    await toggleTaskComplete(id, nextStatus);
    const target = tasks.find((item) => item.id === id);
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isCompleted: nextStatus } : item
      )
    );

    if (nextStatus) {
      await cancelTaskNotification(id);
    } else if (target) {
      await scheduleDeadlineNotification(
        target.id,
        target.title,
        target.subject,
        target.dueDate
      );
    }
  };

  const removeTask = async (id: string) => {
    await deleteTask(id);
    setTasks((prev) => prev.filter((item) => item.id !== id));
    await cancelTaskNotification(id);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks: user ? tasks : [],
        loading,
        error,
        fetchTasks,
        addTask,
        editTask,
        toggleComplete,
        removeTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};
