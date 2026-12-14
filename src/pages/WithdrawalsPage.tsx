import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Withdraw ab Royalties page ke naye 2% fee payout system me hai —
// yahan aane par seedha wahan bhej dete hain.
const WithdrawalsPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/dashboard/royalties', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center text-white p-6">
      <div className="text-center">
        <p className="text-lg font-medium">Withdraw ab Royalties page par hai</p>
        <p className="text-sm text-gray-400 mt-1">Redirect kar rahe hain — 2% processing charge wala naya payout system</p>
      </div>
    </div>
  );
};

export default WithdrawalsPage;
