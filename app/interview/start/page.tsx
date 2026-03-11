'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { interviewService } from '@/services/interviewService';
import { StartInterviewRequest } from '@/types/interview';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

const JOB_ROLES = ['Software Engineer', 'Data Scientist', 'ML Engineer'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const QUESTION_COUNTS = [3, 5, 10];

export default function StartInterviewPage() {
  const router = useRouter();
  const [role, setRole] = useState(JOB_ROLES[0]);
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[0]);
  const [count, setCount] = useState(QUESTION_COUNTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const resp = await interviewService.startInterview({
        role,
        difficulty,
        question_count: count,
      });
      router.push(`/interview/session/${resp.session_id}`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to start');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Card className="w-full max-w-md p-8">
        <h2 className="text-2xl font-semibold mb-6">Start New Interview</h2>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        <form onSubmit={handleStart} className="space-y-4">
          <div>
            <Label htmlFor="role">Job Role</Label>
            <select
              id="role"
              className="block w-full mt-1 border rounded p-2"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {JOB_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="difficulty">Difficulty</Label>
            <select
              id="difficulty"
              className="block w-full mt-1 border rounded p-2"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="count">Number of Questions</Label>
            <select
              id="count"
              className="block w-full mt-1 border rounded p-2"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            >
              {QUESTION_COUNTS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Starting...' : 'Start Interview'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
