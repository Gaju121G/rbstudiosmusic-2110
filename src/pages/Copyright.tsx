// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import CopyrightClaims from '@/components/dashboard/CopyrightClaims';

const Copyright = () => {
  return (
    <DashboardLayout>
      <CopyrightClaims />
    </DashboardLayout>
  );
};

export default Copyright;
