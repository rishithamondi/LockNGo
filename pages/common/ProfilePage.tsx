import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateUserProfile } from '../../services/mockApi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({ name: user.name, phone: user.phone || '' });
    }
  }, [user]);

  if (!user) {
    return <div>Loading profile...</div>;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updatedUser = await updateUserProfile(user.id, formData);
      updateUser(updatedUser); // Update context
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update profile", error);
      // You could show an error message to the user here
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleCancel = () => {
    setFormData({ name: user.name, phone: user.phone || '' });
    setIsEditing(false);
  }

  const DetailItem: React.FC<{ label: string; value: string; icon: JSX.Element }> = ({ label, value, icon }) => (
    <div className="flex items-center gap-4">
      <div className="flex-shrink-0 h-8 w-8 text-slate-400 dark:text-slate-500">{icon}</div>
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      <Card
        title="My Profile"
        actions={
          !isEditing && (
            <Button variant="secondary" onClick={() => setIsEditing(true)}>
              Edit Profile
            </Button>
          )
        }
      >
        <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 flex items-center justify-center text-4xl font-bold mb-4 border-4 border-white dark:border-slate-800">
                {user.name.charAt(0).toUpperCase()}
            </div>
            {!isEditing ? (
                 <>
                    <h1 className="text-3xl font-bold">{user.name}</h1>
                    <p className="text-slate-500 dark:text-slate-400 capitalize mb-8">{user.role} Account</p>
                 </>
            ) : (
                <div className="w-full max-w-sm mb-6">
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full text-center text-3xl font-bold bg-transparent border-b-2 border-slate-300 dark:border-slate-600 focus:border-cyan-500 focus:outline-none transition"
                    />
                </div>
            )}
        </div>
        
        <div className="mt-8 space-y-6 text-left">
             <DetailItem 
                label="Email Address"
                value={user.email}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>}
            />
            {isEditing ? (
                 <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 h-8 w-8 text-slate-400 dark:text-slate-500"><svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.518.759a11.024 11.024 0 006.196 6.196l.759-1.518a1 1 0 011.06-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg></div>
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Phone Number</p>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="font-medium bg-transparent border-b-2 border-slate-300 dark:border-slate-600 focus:border-cyan-500 focus:outline-none transition"
                        />
                    </div>
                </div>
            ) : (
                <DetailItem 
                    label="Phone Number"
                    value={user.phone || 'Not provided'}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.518.759a11.024 11.024 0 006.196 6.196l.759-1.518a1 1 0 011.06-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>}
                />
            )}
        </div>

        {isEditing && (
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700/50 flex justify-end gap-4">
            <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
            <Button onClick={handleSave} isLoading={isSaving}>Save Changes</Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ProfilePage;