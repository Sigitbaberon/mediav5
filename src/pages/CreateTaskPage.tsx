
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, SubmitHandler } from 'react-hook-form';
import { createTask } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { CreateTaskPayload, Platform, TaskType } from '../types';
import { Loader2, Coins } from 'lucide-react';

const platforms: Platform[] = ['tiktok', 'youtube', 'instagram', 'facebook'];
const taskTypes: TaskType[] = ['like', 'follow', 'view'];

const CreateTaskPage = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<CreateTaskPayload>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, refetchUser } = useAuth();

  const coinsPerCompletion = watch('coins_per_completion', 0);
  const targetCompletions = watch('target_completions', 0);
  const totalCost = (coinsPerCompletion || 0) * (targetCompletions || 0);
  
  const onSubmit: SubmitHandler<CreateTaskPayload> = async (data) => {
    if (user && user.coins < totalCost) {
        toast.error("You don't have enough coins for this task.");
        return;
    }
    
    setLoading(true);
    try {
      const payload = {
        ...data,
        coins_per_completion: Number(data.coins_per_completion),
        target_completions: Number(data.target_completions),
      };
      await createTask(payload);
      toast.success('Task created successfully!');
      refetchUser(); // Refetch user to update coin balance in navbar
      navigate('/my-tasks');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-white text-center">Create a New Task</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6 bg-gray-800 rounded-lg shadow-lg">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="platform" className="text-sm font-bold text-gray-400 block mb-2">Platform</label>
              <select
                id="platform"
                {...register('platform', { required: 'Platform is required' })}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white capitalize focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                {platforms.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              {errors.platform && <p className="text-red-400 text-sm mt-1">{errors.platform.message}</p>}
            </div>

            <div>
              <label htmlFor="task_type" className="text-sm font-bold text-gray-400 block mb-2">Task Type</label>
              <select
                id="task_type"
                {...register('task_type', { required: 'Task type is required' })}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white capitalize focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                {taskTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.task_type && <p className="text-red-400 text-sm mt-1">{errors.task_type.message}</p>}
            </div>
        </div>

        <div>
            <label htmlFor="title" className="text-sm font-bold text-gray-400 block mb-2">Task Title</label>
            <input
              type="text"
              id="title"
              placeholder="e.g., Like my new travel video!"
              {...register('title', { required: 'Title is required', maxLength: 80 })}
              className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            {errors.title && <p className="text-red-400 text-sm mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label htmlFor="url" className="text-sm font-bold text-gray-400 block mb-2">Content URL</label>
          <input
            type="url"
            id="url"
            placeholder="https://tiktok.com/..."
            {...register('url', { required: 'URL is required' })}
            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          {errors.url && <p className="text-red-400 text-sm mt-1">{errors.url.message}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="coins_per_completion" className="text-sm font-bold text-gray-400 block mb-2">Coins per Completion</label>
              <input
                type="number"
                id="coins_per_completion"
                {...register('coins_per_completion', { required: 'This is required', valueAsNumber: true, min: 1 })}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              {errors.coins_per_completion && <p className="text-red-400 text-sm mt-1">{errors.coins_per_completion.message}</p>}
            </div>
            <div>
              <label htmlFor="target_completions" className="text-sm font-bold text-gray-400 block mb-2">Target Completions</label>
              <input
                type="number"
                id="target_completions"
                {...register('target_completions', { required: 'This is required', valueAsNumber: true, min: 1 })}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              {errors.target_completions && <p className="text-red-400 text-sm mt-1">{errors.target_completions.message}</p>}
            </div>
        </div>

        <div className="p-4 bg-gray-900 rounded-lg text-center">
            <p className="text-gray-400">Total Cost</p>
            <div className="flex justify-center items-center text-3xl font-bold text-yellow-400 mt-1">
                <Coins className="mr-2" />
                <span>{isNaN(totalCost) ? 0 : totalCost}</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">Your current balance: {user?.coins} coins</p>
        </div>

        <button
          type="submit"
          disabled={loading || (user && user.coins < totalCost) || totalCost <= 0}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? <Loader2 className="animate-spin" /> : 'Create Task'}
        </button>
      </form>
    </div>
  );
};

export default CreateTaskPage;
