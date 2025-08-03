
import React, { useState, useEffect, useCallback } from 'react';
import { User, Task } from '../types';
import { getAdminAllUsers, getAdminAllTasks, addCoinsToUser, toggleUserBlock, deleteAdminTask } from '../services/api';
import toast from 'react-hot-toast';
import { Loader2, Coins, UserX, UserCheck, Trash2 } from 'lucide-react';

const AdminDashboardPage = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [usersData, tasksData] = await Promise.all([getAdminAllUsers(), getAdminAllTasks()]);
            setUsers(usersData);
            setTasks(tasksData);
        } catch (error: any) {
            toast.error(error.message || "Failed to fetch admin data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAddCoins = async (userId: string) => {
        const amountStr = prompt("How many coins to add?");
        if (amountStr) {
            const amount = parseInt(amountStr, 10);
            if (!isNaN(amount) && amount > 0) {
                try {
                    await addCoinsToUser(userId, amount);
                    toast.success('Coins added successfully');
                    fetchData();
                } catch (err: any) {
                    toast.error(err.message);
                }
            } else {
                toast.error("Please enter a valid positive number.");
            }
        }
    };

    const handleToggleBlock = async (userId: string, isBlocked: boolean) => {
        if (window.confirm(`Are you sure you want to ${isBlocked ? 'unblock' : 'block'} this user?`)) {
            try {
                await toggleUserBlock(userId, !isBlocked);
                toast.success(`User ${isBlocked ? 'unblocked' : 'blocked'} successfully`);
                fetchData();
            } catch (err: any) {
                toast.error(err.message);
            }
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        if (window.confirm("Are you sure you want to delete this task? This cannot be undone.")) {
            try {
                await deleteAdminTask(taskId);
                toast.success('Task deleted successfully');
                fetchData();
            } catch (err: any) {
                toast.error(err.message);
            }
        }
    };


    return (
        <div>
            <h1 className="text-4xl font-bold mb-8 text-white">Admin Dashboard</h1>

            <div className="mb-8 border-b border-gray-700">
                <nav className="flex space-x-4" aria-label="Tabs">
                    <button onClick={() => setActiveTab('users')} className={`px-3 py-2 font-medium text-sm rounded-t-lg ${activeTab === 'users' ? 'border-b-2 border-cyan-400 text-cyan-400' : 'text-gray-400 hover:text-white'}`}>
                        Users ({users.length})
                    </button>
                    <button onClick={() => setActiveTab('tasks')} className={`px-3 py-2 font-medium text-sm rounded-t-lg ${activeTab === 'tasks' ? 'border-b-2 border-cyan-400 text-cyan-400' : 'text-gray-400 hover:text-white'}`}>
                        Tasks ({tasks.length})
                    </button>
                </nav>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="animate-spin text-cyan-400" size={48} />
                </div>
            ) : activeTab === 'users' ? (
                <UsersTable users={users} onAddCoins={handleAddCoins} onToggleBlock={handleToggleBlock} />
            ) : (
                <TasksTable tasks={tasks} onDeleteTask={handleDeleteTask} />
            )}
        </div>
    );
};

const UsersTable = ({ users, onAddCoins, onToggleBlock }: { users: User[], onAddCoins: (id: string) => void, onToggleBlock: (id: string, isBlocked: boolean) => void }) => (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700/50">
                <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Role</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Coins</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
                {users.map(user => (
                    <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-white">{user.username}</div>
                            <div className="text-sm text-gray-400">{user.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 capitalize">{user.role}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">{user.coins}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.is_blocked ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'}`}>
                                {user.is_blocked ? 'Blocked' : 'Active'}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                                <button onClick={() => onAddCoins(user.id)} className="text-yellow-400 hover:text-yellow-300" title="Add Coins"><Coins size={18}/></button>
                                <button onClick={() => onToggleBlock(user.id, !!user.is_blocked)} className={user.is_blocked ? 'text-green-400 hover:text-green-300' : 'text-red-400 hover:text-red-300'} title={user.is_blocked ? 'Unblock User' : 'Block User'}>
                                    {user.is_blocked ? <UserCheck size={18}/> : <UserX size={18}/>}
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const TasksTable = ({ tasks, onDeleteTask }: { tasks: Task[], onDeleteTask: (id: string) => void }) => (
     <div className="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700/50">
                <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Title</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Creator</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Progress</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
                {tasks.map(task => (
                    <tr key={task.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-white">{task.title}</div>
                             <div className="text-sm text-gray-400 capitalize">{task.platform} - {task.task_type}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{task.creator_username}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{task.current_completions} / {task.target_completions}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                             <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize
                                ${task.status === 'active' && 'bg-blue-500/20 text-blue-300'}
                                ${task.status === 'completed' && 'bg-green-500/20 text-green-300'}
                                ${task.status === 'deleted' && 'bg-red-500/20 text-red-300'}
                            `}>
                                {task.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button onClick={() => onDeleteTask(task.id)} className="text-red-400 hover:text-red-300" title="Delete Task"><Trash2 size={18}/></button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);


export default AdminDashboardPage;
