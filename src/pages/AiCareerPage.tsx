import React, { useEffect, useState } from 'react';
import { BookOpen, Sparkles, Upload } from 'lucide-react';
import { aiService } from '../services/endpoints';
import { useApp } from '../store/AppContext';
import { FreeCourse } from '../types';

export const AiCareerPage: React.FC = () => {
  const [tab, setTab] = useState<'resume' | 'skills' | 'courses'>('resume');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeInfo, setResumeInfo] = useState<any>(null);
  const [skillGap, setSkillGap] = useState<any>(null);
  const [courses, setCourses] = useState<FreeCourse[]>([]);
  const { showToast } = useApp();

  useEffect(() => {
    aiService.defaultResume().then((r) => r.data?.success && setResumeInfo(r.data.data)).catch(() => {});
    aiService.skillGap().then((r) => r.data?.success && setSkillGap(r.data.data)).catch(() => {});
    aiService.freeCourses().then((r) => r.data?.success && setCourses(r.data.data?.courses || r.data.data || [])).catch(() => {});
  }, []);

  const uploadSelectedResume = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['pdf', 'doc', 'docx'].includes(ext)) {
      return showToast('Only PDF or Word (.doc, .docx) resumes are allowed.');
    }
    setResumeFile(file);
    const fd = new FormData();
    fd.append('resume', file);
    try {
      const res = await aiService.uploadResume(fd);
      if (res.data?.success) {
        setResumeInfo(res.data.data);
        setResumeFile(null);
        showToast('Resume uploaded & analyzed!');
      } else {
        showToast(res.data?.message || 'This is not a valid resume. Please insert an appropriate resume.');
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Invalid resume file. Please insert an appropriate PDF or Word resume.');
    }
  };

  const handleUploadResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) return showToast('Please insert an appropriate PDF or Word resume.');
    await uploadSelectedResume(resumeFile);
  };

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold">
        <Sparkles className="h-6 w-6 text-indigo-500" /> AI Career Suite
      </h1>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'resume', label: 'Resume & Parser' },
          { id: 'skills', label: 'Skill Gap Analysis' },
          { id: 'courses', label: 'Free Courses' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-600 dark:border-indigo-500/30 dark:bg-[#111836] dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'resume' && (
        <div className="glass-surface space-y-4 rounded-2xl p-6">
          {resumeInfo ? (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-4 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:flex-row sm:items-center">
              <div>
                <p className="font-bold text-emerald-800 dark:text-emerald-200">
                  Uploaded & Active ✓ — {resumeInfo.file_name || 'Resume.pdf'}
                </p>
                {resumeInfo.overall_score !== undefined && (
                  <p className="mt-1 text-emerald-700 dark:text-emerald-300">AI Resume Score: {resumeInfo.overall_score}%</p>
                )}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-300 bg-white/80 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-white dark:border-indigo-400/30 dark:bg-[#17204A] dark:text-indigo-200">
                <Upload className="h-3.5 w-3.5" /> Replace Resume
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadSelectedResume(f);
                  }}
                />
              </label>
            </div>
          ) : (
            <form onSubmit={handleUploadResume} className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadSelectedResume(f);
                }}
                className="text-xs"
              />
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">
                <Upload className="h-4 w-4" /> Upload & Analyze Resume
              </button>
            </form>
          )}
        </div>
      )}

      {tab === 'skills' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-indigo-500/20 dark:bg-[#111836]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">Skill Gap Summary</h2>
              <p className="text-xs text-slate-500 dark:text-slate-300">
                Target Role: <span className="font-semibold text-indigo-600 dark:text-indigo-300">{skillGap?.targetRole || 'Not set (update in Profile)'}</span>
              </p>
            </div>
            {typeof skillGap?.readinessScore === 'number' && (
              <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                Readiness: {skillGap.readinessScore}%
              </span>
            )}
          </div>

          {skillGap ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                  Matched Skills ({(skillGap.matchedSkills || []).length})
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(skillGap.matchedSkills || []).length > 0 ? (
                    (skillGap.matchedSkills as string[]).map((sk) => (
                      <span key={sk} className="rounded-lg bg-emerald-600/15 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                        {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-300">No matched skills yet.</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                <h3 className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                  Recommended Skills to Learn ({(skillGap.missingSkills || []).length})
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(skillGap.missingSkills || []).length > 0 ? (
                    (skillGap.missingSkills as string[]).map((sk) => (
                      <span key={sk} className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
                        {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-300">All target skills covered!</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-300">Add your skills and target role in Profile to compute skill gaps.</p>
          )}
        </div>
      )}

      {tab === 'courses' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-sm text-slate-500">No course recommendations loaded yet.</div>
          ) : (
            courses.map((c, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-indigo-500/20 dark:bg-[#111836]">
                <BookOpen className="h-5 w-5 text-amber-500" />
                <h3 className="mt-2 font-bold">{c.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-300">{c.provider} {c.duration ? `• ${c.duration}` : ''}</p>
                {c.url && (
                  <a href={c.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-300">
                    Open Course &rarr;
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
