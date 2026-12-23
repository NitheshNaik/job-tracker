import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/jobApi';
import { useToast } from '../context/ToastContext';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import { SOURCES, STATUSES, fromDateInput, toDateInput } from '../lib/jobs';
import ErrorBanner from '../components/ErrorBanner';
import { SkeletonCard } from '../components/SkeletonLoader';
import TextField from '../components/TextField';
import { ArrowLeftIcon, DocumentIcon, LinkIcon, SpinnerIcon, UserIcon } from '../components/Icons';

const TEXT_FIELDS = ['companyName', 'jobTitle', 'jobLink', 'resumeUsed', 'referralContact', 'nextSteps', 'notes'];

function toForm(job = {}) {
  const form = {
    status: job.status || 'Applied',
    source: job.source || 'LinkedIn',
    dateApplied: toDateInput(job.dateApplied || new Date()),
  };
  for (const field of TEXT_FIELDS) form[field] = job[field] || '';
  return form;
}

function validate(form) {
  const errors = {};
  if (!form.companyName.trim()) errors.companyName = 'Enter the company name.';
  if (!form.jobTitle.trim()) errors.jobTitle = 'Enter the job title.';
  if (form.jobLink.trim() && !/^https?:\/\/\S+$/i.test(form.jobLink.trim())) {
    errors.jobLink = 'Enter a full link starting with http:// or https://.';
  }
  if (!form.dateApplied) errors.dateApplied = 'Enter the date you applied.';
  else if (form.dateApplied > toDateInput()) errors.dateApplied = "This date can't be in the future.";
  return errors;
}

function OptionGroup({ label, options, selected, onSelect }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-[13px] font-medium mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onSelect(opt)}
            aria-pressed={selected === opt}
            className="chip min-h-[40px]"
          >
            {opt}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function TextArea({ label, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium">{label}</label>
      <textarea id={id} {...props} className="field p-3.5 resize-y" />
    </div>
  );
}

function Editor({ job }) {
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const formRef = useRef(null);
  const [form, setForm] = useState(() => toForm(job));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useAntigravityMotion(formRef, []);

  // On a freshly opened tab there is no page to go back to
  const goBack = () => (location.key === 'default' ? navigate('/jobs') : navigate(-1));

  const pick = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };
  const bind = (field) => ({
    value: form[field],
    onChange: (e) => pick(field, e.target.value),
    error: errors[field],
  });

  async function handleSave(e) {
    e.preventDefault();
    if (saving) return;

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }

    const payload = { status: form.status, source: form.source };
    for (const field of TEXT_FIELDS) payload[field] = form[field].trim();
    // Keep the stored time of day unless the user picked another date
    if (!job || form.dateApplied !== toDateInput(job.dateApplied)) {
      payload.dateApplied = fromDateInput(form.dateApplied);
    }

    setSaving(true);
    try {
      if (job) await api.put(`/jobs/${job._id}`, payload);
      else await api.post('/jobs', payload);
      showToast('success', job ? 'Changes saved.' : `${payload.companyName} application added.`);
      if (job) goBack();
      else navigate('/jobs', { replace: true });
    } catch (err) {
      showToast('error', getErrorMessage(err, 'Could not save the application.'));
      setSaving(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSave} noValidate className="ag-stagger-group space-y-5">
      <section className="ag-stagger-item apple-card p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="Company name" placeholder="e.g. Stripe" autoComplete="organization" required {...bind('companyName')} />
        <TextField label="Job title" placeholder="e.g. Frontend Engineer" autoComplete="off" required {...bind('jobTitle')} />
        <TextField label="Date applied" type="date" max={toDateInput()} required {...bind('dateApplied')} />
        <TextField label="Job link" type="url" icon={LinkIcon} placeholder="https://..." autoComplete="off" {...bind('jobLink')} />
      </section>

      <section className="ag-stagger-item apple-card p-5 sm:p-6 space-y-5">
        <OptionGroup label="Status" options={STATUSES} selected={form.status} onSelect={(v) => pick('status', v)} />
        <OptionGroup label="Source" options={SOURCES} selected={form.source} onSelect={(v) => pick('source', v)} />
      </section>

      <section className="ag-stagger-item apple-card p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="Resume used" icon={DocumentIcon} placeholder="e.g. Frontend resume v3" autoComplete="off" {...bind('resumeUsed')} />
          <TextField label="Referral or contact" icon={UserIcon} placeholder="e.g. Priya, recruiter" autoComplete="off" {...bind('referralContact')} />
        </div>
        <TextField label="Next step" placeholder="e.g. Send take-home by Friday" autoComplete="off" {...bind('nextSteps')} />
        <TextArea
          label="Notes"
          rows={4}
          placeholder="Requirements, salary range, interview prep..."
          value={form.notes}
          onChange={(e) => pick('notes', e.target.value)}
        />
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <button type="button" onClick={goBack} className="btn-secondary w-full sm:w-auto">Cancel</button>
        <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto sm:min-w-[170px]">
          {saving && <SpinnerIcon size={17} />}
          <span>{saving ? 'Saving...' : job ? 'Save changes' : 'Add application'}</span>
        </button>
      </div>
    </form>
  );
}

/** Loads the application for /jobs/:id/edit before showing the form. */
function EditLoader({ id }) {
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get(`/jobs/${id}`)
      .then((res) => active && setJob(res.data.data))
      .catch((err) => active && setError(getErrorMessage(err, 'Could not load this application.')));
    return () => {
      active = false;
    };
  }, [id, attempt]);

  if (job) return <Editor job={job} />;
  if (error) {
    return (
      <ErrorBanner
        message={error}
        onRetry={() => {
          setError('');
          setAttempt((n) => n + 1);
        }}
      />
    );
  }
  return <SkeletonCard />;
}

/** Used for both /add and /jobs/:id/edit. */
export default function JobForm() {
  const { id } = useParams();

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-6">
      <div className="space-y-2">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 min-h-[36px] text-[14px] font-medium text-[#0066CC] hover:underline"
        >
          <ArrowLeftIcon size={14} />
          <span>Applications</span>
        </Link>
        <h1 className="text-[30px] sm:text-[34px] font-bold leading-tight">
          {id ? 'Edit application' : 'New application'}
        </h1>
        {!id && <p className="text-[15px] text-[#6E6E73]">Only the company and job title are required.</p>}
      </div>

      {id ? <EditLoader key={id} id={id} /> : <Editor />}
    </div>
  );
}
