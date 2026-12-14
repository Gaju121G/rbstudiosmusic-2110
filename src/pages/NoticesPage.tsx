// @ts-nocheck
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import NoticeBoard from '@/components/dashboard/NoticeBoard';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';

const NoticesPage = () => {
  const [userType, setUserType] = useState<'artist' | 'label'>('artist');

  useEffect(() => {
    const detectType = async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const uid = user.userUuid || user.uuid;
        const profiles = await db.query('user_profiles', { user_id: `eq.${uid}` });
        if (profiles?.length > 0 && profiles[0].account_type === 'label') {
          setUserType('label');
        }
      } catch {
        /* account type detect nahi hua — artist default */
      }
    };
    detectType();
  }, []);

  return (
    <DashboardLayout>
      <NoticeBoard userType={userType} />
    </DashboardLayout>
  );
};

export default NoticesPage;
