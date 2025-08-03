
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTaskById, verifyTaskCompletion } from '../services/api';
import { Task } from '../types';
import toast from 'react-hot-toast';
import { Loader2, CheckCircle, ExternalLink, Timer, AlertTriangle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const TaskWorkerPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const { refetchUser } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState(10);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!taskId) {
      navigate('/dashboard');
      return;
    }

    const fetchTask = async () => {
      try {
        const taskData = await getTaskById(taskId);
        setTask(taskData);
      } catch (err: any) {
        setError(err.message || 'Could not load the task.');
        toast.error(err.message || 'Could not load the task.');
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [taskId, navigate]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    } else if (timer === 0) {
      setTimerActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timer]);

  const handleStartTask = () => {
    if (!task) return;
    window.open(task.url, '_blank');
    setTimerActive(true);
  };

  const handleVerify = async () => {
    if (!taskId || timer > 0) return;
    setVerifying(true);
    try {
      const result = await verifyTaskCompletion(taskId);
      toast.success(result.message);
      refetchUser(); // Update coin balance
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Verification failed.');
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-cyan-400" size={48} />
      </div>
    );
  }

  if (error) {
    return (
        <div className="max-w-md mx-auto text-center bg-gray-800 p-8 rounded-lg">
            <AlertTriangle size={48} className="mx-auto text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">An Error Occurred</h2>
            <p className="text-red-400">{error}</p>
        </div>
    );
  }

  if (!task) {
    return <div className="text-center">Task not found.</div>;
  }

  return (
    <div className="max-w-lg mx-auto bg-gray-800 rounded-lg shadow-lg p-8 text-center">
      <h1 className="text-3xl font-bold text-white mb-2">Complete Task</h1>
      <p className="text-lg text-gray-300 mb-6">{task.title}</p>

      <div className="space-y-4">
        <p className="text-gray-400">
          1. Click the button below to open the content in a new tab.
        </p>
        <p className="text-gray-400">
          2. Perform the required action (e.g., Like, Follow).
        </p>
        <p className="text-gray-400">
          3. Return here and click "Verify" after the timer ends.
        </p>
      </div>

      <div className="my-8">
        <button
          onClick={handleStartTask}
          disabled={timerActive}
          className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          <ExternalLink className="mr-2" size={20}/>
          Open Content
        </button>
      </div>

      <div className="my-8">
        {timerActive ? (
          <div className="flex flex-col items-center">
            <p className="text-gray-400 mb-2">Please wait before verifying...</p>
            <div className="flex items-center text-4xl font-bold text-cyan-400">
              <Timer className="mr-3" size={40}/>
              <span>{timer}s</span>
            </div>
          </div>
        ) : (
            <button
            onClick={handleVerify}
            disabled={verifying || timer > 0 || !timerActive && timer === 10}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
            >
            {verifying ? (
                <Loader2 className="animate-spin" />
            ) : (
                <div className="flex items-center">
                    <CheckCircle className="mr-2" size={20}/>
                    Verify Completion
                </div>
            )}
            </button>
        )}
      </div>

    </div>
  );
};

export default TaskWorkerPage;
