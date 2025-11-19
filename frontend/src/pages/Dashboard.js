import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, User, PlusCircle } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalNotes: 0, recentNotes: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/notes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats({
        totalNotes: response.data.length,
        recentNotes: response.data.slice(0, 5)
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="dashboard-welcome">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">Here's what's happening with your notes today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card data-testid="dashboard-stat-card-1">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Notes</CardTitle>
              <FileText className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900" data-testid="dashboard-total-notes">
                {stats.totalNotes}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="dashboard-stat-card-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Member Since</CardTitle>
              <Calendar className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-gray-900" data-testid="dashboard-member-since">
                {user?.created_at ? format(new Date(user.created_at), 'MMM yyyy') : 'N/A'}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="dashboard-stat-card-3">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Account</CardTitle>
              <User className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium text-gray-900" data-testid="dashboard-user-email">
                {user?.email}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8 text-gray-500">Loading...</div>
              ) : stats.recentNotes.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentNotes.map((note, index) => (
                    <div
                      key={note.id}
                      className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => navigate(`/notes/${note.id}`)}
                      data-testid={`dashboard-recent-note-${index}`}
                    >
                      <h4 className="font-medium text-gray-900 mb-1">{note.title}</h4>
                      <p className="text-sm text-gray-600 line-clamp-1">{note.content}</p>
                    </div>
                  ))}
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => navigate('/notes')}
                    data-testid="dashboard-view-all-notes-btn"
                  >
                    View All Notes
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8" data-testid="dashboard-no-notes">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">No notes yet</p>
                  <Button onClick={() => navigate('/notes/new')} data-testid="dashboard-create-first-note-btn">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Create Your First Note
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full justify-start"
                onClick={() => navigate('/notes/new')}
                data-testid="dashboard-new-note-btn"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Create New Note
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate('/notes')}
                data-testid="dashboard-browse-notes-btn"
              >
                <FileText className="h-4 w-4 mr-2" />
                Browse All Notes
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;