import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ok   = (res, data, status = 200) => res.status(status).json({ success: true,  data });
const fail = (res, error, status = 500) => res.status(status).json({ success: false, error });

// Only these fields can be set by a client. Anything else in the body — most
// importantly `user` and `_id` — is ignored.
const EDITABLE_FIELDS = [
  'companyName', 'jobTitle', 'jobLink', 'source', 'resumeUsed',
  'referralContact', 'status', 'dateApplied', 'nextSteps', 'notes',
];

// Accepted alternative names → schema field
const ALIASES = {
  company: 'companyName',
  title: 'jobTitle',
  position: 'jobTitle',
  link: 'jobLink',
  url: 'jobLink',
  resume: 'resumeUsed',
};

function pickJobFields(body = {}) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  for (const [alias, field] of Object.entries(ALIASES)) {
    if (body[alias] && !data[field]) data[field] = body[alias];
  }
  // An empty date means "not provided": use the default / keep the current value
  if (!data.dateApplied) delete data.dateApplied;
  return data;
}

/** Turn Mongoose errors into a short message, or null if it isn't a client error. */
function clientError(err) {
  if (err.name === 'ValidationError') {
    const first = Object.values(err.errors)[0];
    return first?.name === 'CastError' ? `Invalid value for ${first.path}` : first?.message ?? err.message;
  }
  if (err.name === 'CastError') {
    return err.path === '_id' ? 'Invalid job application ID' : `Invalid value for ${err.path}`;
  }
  return null;
}

function handleError(res, err, fallback) {
  const message = clientError(err);
  if (message) return fail(res, message, 400);
  console.error('[jobController]', err);
  return fail(res, fallback);
}

// ─── POST /api/jobs ───────────────────────────────────────────────────────────
export const createJob = async (req, res) => {
  try {
    const job = await JobApplication.create({ ...pickJobFields(req.body), user: req.user.id });
    return ok(res, job, 201);
  } catch (err) {
    return handleError(res, err, 'Server error while creating job application');
  }
};

// ─── GET /api/jobs ────────────────────────────────────────────────────────────
// Supports: ?status=  ?source=  ?sort=newest|oldest
export const getJobs = async (req, res) => {
  try {
    const { status, source, sort } = req.query;

    // ── Always scope to the current user ──────────────────────────────────────
    const filter = { user: req.user.id };
    if (status && status !== 'All')          filter.status = String(status);
    if (source && source !== 'All Sources')  filter.source = String(source);

    const sortOrder = sort === 'oldest' ? 1 : -1;

    const jobs = await JobApplication
      .find(filter)
      .sort({ dateApplied: sortOrder, createdAt: sortOrder });

    return ok(res, jobs);
  } catch (err) {
    return handleError(res, err, 'Server error while fetching job applications');
  }
};

// ─── GET /api/jobs/:id ────────────────────────────────────────────────────────
export const getJob = async (req, res) => {
  try {
    const job = await JobApplication.findOne({ _id: req.params.id, user: req.user.id });
    if (!job) return fail(res, 'Job application not found', 404);
    return ok(res, job);
  } catch (err) {
    return handleError(res, err, 'Server error while fetching job application');
  }
};

// ─── PUT /api/jobs/:id ────────────────────────────────────────────────────────
export const updateJob = async (req, res) => {
  try {
    // Scope to owner — prevents users editing each other's applications
    const job = await JobApplication.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: pickJobFields(req.body) },
      { new: true, runValidators: true }
    );

    if (!job) return fail(res, 'Job application not found', 404);
    return ok(res, job);
  } catch (err) {
    return handleError(res, err, 'Server error while updating job application');
  }
};

// ─── DELETE /api/jobs/:id ─────────────────────────────────────────────────────
export const deleteJob = async (req, res) => {
  try {
    // Scope to owner
    const job = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!job) return fail(res, 'Job application not found', 404);
    return ok(res, { message: 'Job application deleted successfully' });
  } catch (err) {
    return handleError(res, err, 'Server error while deleting job application');
  }
};

// ─── GET /api/jobs/stats ──────────────────────────────────────────────────────
export const getJobStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const now    = new Date();

    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd   = thisMonthStart;
    const followUpCutoff = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const [result] = await JobApplication.aggregate([
      // ── Scope entire pipeline to the current user ─────────────────────────
      { $match: { user: userId } },

      {
        $facet: {
          total: [{ $count: 'count' }],

          byStatus: [
            { $group: { _id: '$status', count: { $sum: 1 } } },
          ],

          thisMonth: [
            { $match: { dateApplied: { $gte: thisMonthStart, $lt: thisMonthEnd } } },
            { $count: 'count' },
          ],

          lastMonth: [
            { $match: { dateApplied: { $gte: lastMonthStart, $lt: lastMonthEnd } } },
            { $count: 'count' },
          ],

          needingFollowUp: [
            { $match: { status: 'Applied', dateApplied: { $lt: followUpCutoff } } },
            { $sort: { dateApplied: 1 } }, // longest wait first
            { $project: { _id: 1, companyName: 1, jobTitle: 1, dateApplied: 1 } },
          ],
        },
      },
    ]);

    const totalApplied = result.total[0]?.count ?? 0;

    const STATUS_VALUES = ['Applied', 'Assessment', 'Interviewing', 'Rejected', 'Offer', 'Ghosted'];
    const statusCounts  = Object.fromEntries(STATUS_VALUES.map((s) => [s, 0]));
    for (const { _id, count } of result.byStatus) {
      if (_id) statusCounts[_id] = count;
    }

    // Anything the company sent back counts as a response, including an assessment
    const responded    = (statusCounts.Assessment ?? 0) + (statusCounts.Interviewing ?? 0) + (statusCounts.Offer ?? 0) + (statusCounts.Rejected ?? 0);
    const responseRate  = totalApplied > 0 ? Math.round((responded / totalApplied) * 1000) / 10 : 0;
    const rejectionRate = totalApplied > 0 ? Math.round(((statusCounts.Rejected ?? 0) / totalApplied) * 1000) / 10 : 0;

    return ok(res, {
      totalApplied,
      statusCounts,
      responseRate,
      rejectionRate,
      appliedThisMonth: result.thisMonth[0]?.count ?? 0,
      appliedLastMonth: result.lastMonth[0]?.count ?? 0,
      needingFollowUp:  result.needingFollowUp,
    });
  } catch (err) {
    console.error('[getJobStats]', err);
    return fail(res, 'Server error while computing stats');
  }
};
