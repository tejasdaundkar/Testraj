import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const UserManagement = () => {
  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      role: 'OPERATOR',
    },
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const role = watch('role');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/users`);
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to load users');
      console.error(error);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/users`, data);
      toast.success('User created successfully');
      reset({ role: 'OPERATOR' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create user');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (username) => {
    if (!window.confirm(`Are you sure you want to delete user "${username}"?`)) return;

    try {
      await axios.delete(`${API_URL}/users/${username}`);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete user');
      console.error(error);
    }
  };

  return (
    <div data-testid="user-management-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          User Management
        </h1>
        <p className="font-body text-slate-600 mt-2">Manage system users</p>
      </div>

      <Card className="border-slate-200 shadow-sm max-w-2xl">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-bold text-slate-900">
            Create New User
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="username" className="font-body font-medium text-slate-700">
                Username
              </Label>
              <Input
                id="username"
                data-testid="user-username-input"
                {...register('username', { required: true })}
                className="mt-1.5 h-10 font-body"
                placeholder="Enter username"
              />
            </div>

            <div>
              <Label htmlFor="password" className="font-body font-medium text-slate-700">
                Password
              </Label>
              <Input
                id="password"
                data-testid="user-password-input"
                type="password"
                {...register('password', { required: true })}
                className="mt-1.5 h-10 font-body"
                placeholder="Enter password"
              />
            </div>

            <div>
              <Label htmlFor="role" className="font-body font-medium text-slate-700">
                Role
              </Label>
              <Select value={role} onValueChange={(value) => setValue('role', value)}>
                <SelectTrigger data-testid="user-role-select" className="mt-1.5 h-10 font-body">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                  <SelectItem value="OPERATOR">OPERATOR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              data-testid="create-user-button"
              disabled={loading}
              className="w-full bg-blue-700 hover:bg-blue-800 font-body font-medium"
            >
              <Plus className="h-4 w-4 mr-2" />
              {loading ? 'Creating...' : 'Create User'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-bold text-slate-900">
            All Users ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <p className="text-center py-8 font-body text-slate-600">No users found</p>
          ) : (
            <div className="overflow-auto rounded-md border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Username
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Role
                    </th>
                    <th className="h-12 px-4 text-center align-middle font-body font-medium text-slate-500 text-sm">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.username}
                      data-testid={`user-row-${user.username}`}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50/50"
                    >
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {user.username}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            user.role === 'ADMIN'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex items-center justify-center">
                          {!['admin', 'operator'].includes(user.username) && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(user.username)}
                              data-testid={`delete-user-${user.username}`}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserManagement;