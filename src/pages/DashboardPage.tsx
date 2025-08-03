import React, { useState, useEffect, useCallback } from 'react';
import { Task } from '../types';
import { getAvailableTasks } from '../services/api';
import toast from 'react-hot-toast';
import { Loader2, ThumbsUp, UserPlus, Eye, Coins } from 'lucide-react';
import { Link } from 'react-router-dom';

const PlatformIcons: { [key: string]: React.ReactNode } = {
  youtube: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>,
  tiktok: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M12 12a4 4 0 1 0 4 4v-12a5 5 0 0 0-5-5v12a5 5 0 0 0 5 5Z"/></svg>,
  instagram: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-500"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>,
  facebook: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>,
};

const TaskTypeIcons: { [key: string]: React.ReactNode } = {
  like: <ThumbsUp size={18} className="text-green-400" />,
  follow: <UserPlus size={18} className="text-blue-400" />,
  view: <Eye size={18} className="text-purple-400" />,
};


const TaskCard = ({ task }: { task: Task }) => (
    <div className="bg-gray-800 rounded-lg shadow-lg p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-cyan-500/20 hover:border-cyan-500 border border-transparent">
        <div>
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center space-x-3">
                    {PlatformIcons[task.platform]}
                    <h3 className="text-lg font-bold text-white capitalize">{task.title}</h3>
                </div>
                <div className="flex items-center space-x-2 bg-gray-700 px-3 py-1 rounded-full text-sm">
                    {TaskTypeIcons[task.task_type]}
                    <span className="capitalize">{task.task_type}</span>
                </div>
            </div>
            <p className="text-gray-400 mb-4">
                <span className="font-semibold text-gray-300">Creator:</span> {task.creator_username}
            </p>
        </div>
        <div className="flex justify-between items-center mt-4">
            <div className="flex items-center space-x-2 text-yellow-400">
                <Coins size={20}/>
                <span className="text-xl font-bold">{task.coins_per_completion}</span>
            </div>
            <Link to={`/task/${task.id}`} className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                Kerjakan
            </Link>
        </div>
    </div>
);


const DashboardPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const availableTasks = await getAvailableTasks();
      setTasks(availableTasks);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8 text-white">Available Tasks</h1>
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin text-cyan-400" size={48} />
        </div>
      ) : tasks.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-800 rounded-lg">
          <h2 className="text-2xl font-semibold text-white">No Tasks Available</h2>
          <p className="text-gray-400 mt-2">Check back later or create your own task to promote your content!</p>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;