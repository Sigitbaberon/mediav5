import React, { useState, useEffect, useCallback } from 'react';
import { Task } from '../types';
import { getMyTasks } from '../services/api';
import toast from 'react-hot-toast';
import { Loader2, Zap, CheckCircle, Clock } from 'lucide-react';

const MyTaskCard = ({ task }: { task: Task }) => {
    const progressPercentage = (task.current_completions / task.target_completions) * 100;

    return (
        <div className="bg-gray-800 rounded-lg shadow-lg p-5">
            <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-white">{task.title}</h3>
                <span className={`px-3 py-1 text-sm font-semibold rounded-full capitalize
                    ${task.status === 'active' && 'bg-blue-500/20 text-blue-300'}
                    ${task.status === 'completed' && 'bg-green-500/20 text-green-300'}
                    ${task.status === 'deleted' && 'bg-red-500/20 text-red-300'}
                `}>
                    {task.status}
                </span>
            </div>
            <p className="text-gray-400 text-sm mb-4">
                <a href={task.url} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 break-all">{task.url}</a>
            </p>
            <div className="space-y-3">
                <div className="flex justify-between items-center text-gray-300">
                    <span className="flex items-center"><Zap size={16} className="mr-2 text-yellow-400"/>Cost/completion:</span>
                    <span className="font-bold">{task.coins_per_completion} coins</span>
                </div>
                <div className="flex justify-between items-center text-gray-300">
                    <span className="flex items-center"><CheckCircle size={16} className="mr-2 text-green-400"/>Target:</span>
                    <span className="font-bold">{task.target_completions} completions</span>
                </div>
                <div className="flex justify-between items-center text-gray-300">
                     <span className="flex items-center"><Clock size={16} className="mr-2 text-purple-400"/>Created:</span>
                    <span className="font-bold">{new Date(task.created_at).toLocaleDateString()}</span>
                </div>
            </div>
            <div className="mt-4">
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-300">Progress</span>
                    <span className="text-sm font-medium text-gray-300">{task.current_completions} / {task.target_completions}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                    <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                </div>
            </div>
        </div>
    );
};

const MyTasksPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const myTasks = await getMyTasks();
      setTasks(myTasks);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch your tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8 text-white">My Created Tasks</h1>
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin text-cyan-400" size={48} />
        </div>
      ) : tasks.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <MyTaskCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-800 rounded-lg">
          <h2 className="text-2xl font-semibold text-white">You haven't created any tasks yet.</h2>
          <p className="text-gray-400 mt-2">Go to the "Create Task" page to start promoting your content!</p>
        </div>
      )}
    </div>
  );
};

export default MyTasksPage;