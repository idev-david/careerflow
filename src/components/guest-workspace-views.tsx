"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CalendarClock,
  CircleCheck,
  FileText,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { CreateApplicationLink, PageHeading } from "@/components/app-shell";
import { CvUpload } from "@/components/cv-upload";
import { TailoringEditor, TailorWorkspace } from "@/components/tailor-workspace";
import {
  deleteGuestApplication,
  deleteGuestResume,
  getGuestApplicationById,
  getGuestApplications,
  getGuestResumes,
  type GuestApplication,
  type GuestResume,
} from "@/lib/guest-store";

export function GuestMyCvView() {
  const [resumes, setResumes] = useState<GuestResume[]>([]);
  const refresh = useCallback(() => setResumes(getGuestResumes()), []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const current = resumes.find((r) => r.is_current) ?? resumes[0];

  return (
    <>
      <PageHeading
        title="My CV"
        description="Manage your resumes in your browser cache and choose the source document for role-specific tailoring."
      />
      <div className="dashboard-columns">
        <div>
          <section className="panel" style={{ marginBottom: 15 }}>
            <div className="panel-heading">
              <h2>Current CV</h2>
              <ShieldCheck size={17} color="#248c6c" />
            </div>
            {current ? (
              <>
                <GuestResumeRow
                  resume={current}
                  current
                  onDelete={() => {
                    deleteGuestResume(current.id);
                    refresh();
                  }}
                />
                {current.extracted_text && (
                  <details className="resume-text-review">
                    <summary>Review extracted CV text</summary>
                    <pre>{current.extracted_text}</pre>
                  </details>
                )}
              </>
            ) : (
              <div className="empty-state">No CV uploaded yet. Upload one below to get started.</div>
            )}
          </section>
          <CvUpload onUploaded={refresh} />
        </div>
        <section className="panel">
          <div className="panel-heading">
            <h2>My resumes</h2>
            <span className="count-pill">{resumes.length}</span>
          </div>
          {resumes.length ? (
            <div className="status-list">
              {resumes.map((resume) => (
                <GuestResumeRow
                  key={resume.id}
                  resume={resume}
                  current={resume.is_current}
                  onDelete={() => {
                    deleteGuestResume(resume.id);
                    refresh();
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FileText size={19} />
              <br />
              Your uploaded CVs will appear in your browser cache here.
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function GuestResumeRow({
  resume,
  current,
  onDelete,
}: {
  resume: GuestResume;
  current: boolean;
  onDelete: () => void;
}) {
  return (
    <div className="application-row">
      <div className="company-avatar">
        <FileText size={15} />
      </div>
      <div className="row-info">
        <strong>{resume.file_name}</strong>
        <span>
          Cached {new Date(resume.created_at).toLocaleDateString()} ·{" "}
          {(resume.size_bytes / 1024 / 1024).toFixed(1)} MB · Text ready
        </span>
      </div>
      <div className="resume-row-actions">
        <span className={`status-badge${current ? " current-badge" : " previous-badge"}`}>
          {current ? "Current" : "Previous"}
        </span>
        <button
          type="button"
          className="icon-button"
          aria-label={`Delete ${resume.file_name}`}
          onClick={onDelete}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export function GuestTailorView() {
  const [resumes, setResumes] = useState<GuestResume[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setResumes(getGuestResumes());
    setLoaded(true);
  }, []);

  return (
    <>
      <PageHeading
        title="Tailor for a role"
        description="Start with the opportunity you want. Careerflow will shape your materials around your real experience."
      />
      {loaded ? <TailorWorkspace resumes={resumes} isGuest /> : null}
    </>
  );
}

const columns = ["Saved", "Preparing", "Applied", "Interviewing"];

export function GuestDashboardView() {
  const [rows, setRows] = useState<GuestApplication[]>([]);
  const [cvCount, setCvCount] = useState(0);

  useEffect(() => {
    setRows(getGuestApplications());
    setCvCount(getGuestResumes().length);
  }, []);

  const followups = rows.filter((item) => item.follow_up_at).slice(0, 3);

  return (
    <>
      <PageHeading
        title="At a glance"
        description="Guest mode stores your CVs and tailored drafts locally in your browser cache."
        action={<CreateApplicationLink />}
      />
      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-top"><span>All applications</span><span className="stat-icon"><BriefcaseBusiness size={16} /></span></div>
          <div className="stat-value">{rows.length}</div>
          <div className="stat-foot">Roles in your browser cache</div>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>In progress</span><span className="stat-icon"><CircleCheck size={16} /></span></div>
          <div className="stat-value">{rows.filter((x) => ["preparing", "applied", "interviewing"].includes(x.status)).length}</div>
          <div className="stat-foot">Preparing through interviews</div>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>Follow-ups</span><span className="stat-icon"><CalendarClock size={16} /></span></div>
          <div className="stat-value">{followups.length}</div>
          <div className="stat-foot">Dates you’ve scheduled</div>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>CVs</span><span className="stat-icon"><FileText size={16} /></span></div>
          <div className="stat-value">{cvCount || "—"}</div>
          <div className="stat-foot">Stored in local cache</div>
        </article>
      </section>
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-heading">
          <h2>Application board</h2>
          <Link href="/applications">View all <ArrowRight size={13} style={{ verticalAlign: "middle", marginLeft: 3 }} /></Link>
        </div>
        <div className="board">
          {columns.map((status) => {
            const items = rows.filter((item) => item.status === status.toLowerCase());
            return (
              <section className="board-column" key={status}>
                <div className="column-title">{status}<span className="count-pill">{items.length}</span></div>
                {items.length ? (
                  items.map((item) => (
                    <article key={item.id} className="application-card">
                      <div className="company-row">
                        <span className="company-avatar">{item.company?.slice(0, 1).toUpperCase() || "J"}</span>
                        <span className="company-name">{item.company}</span>
                      </div>
                      <div className="job-title">{item.title}</div>
                      <div className="job-meta">{item.location || "Location not set"}</div>
                      <div className="card-bottom">
                        <span className="followup">
                          {item.follow_up_at ? `Follow up ${new Date(item.follow_up_at).toLocaleDateString()}` : "No follow-up set"}
                        </span>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="empty-state">Nothing here yet</div>
                )}
              </section>
            );
          })}
        </div>
      </div>
      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-heading">
            <h2>Recent applications</h2>
            <Link href="/applications">Open tracker <ArrowRight size={13} style={{ verticalAlign: "middle", marginLeft: 3 }} /></Link>
          </div>
          {rows.length ? (
            <div className="status-list">
              {rows.slice(0, 4).map((item) => (
                <div className="application-row" key={item.id}>
                  <div className="company-avatar">{item.company?.slice(0, 1).toUpperCase() || "J"}</div>
                  <div className="row-info">
                    <strong>{item.title}</strong>
                    <span>{item.company}{item.location ? ` · ${item.location}` : ""}</span>
                  </div>
                  <span className="status-badge">{item.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              Your roles will appear here once you add an application.
              <br />
              <Link href="/applications/new" style={{ color: "var(--blue)", fontWeight: 700 }}>
                Add your first role <ArrowRight size={13} style={{ verticalAlign: "middle" }} />
              </Link>
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Next follow-ups</h2>
            <CalendarClock size={16} color="#8090ad" />
          </div>
          <div className="empty-state">Schedule a follow-up on an application to see it here.</div>
        </section>
      </div>
    </>
  );
}

export function GuestApplicationsView() {
  const [rows, setRows] = useState<GuestApplication[]>([]);

  useEffect(() => {
    setRows(getGuestApplications());
  }, []);

  return (
    <>
      <PageHeading
        title="Applications"
        description="Roles saved locally in your browser cache."
        action={<CreateApplicationLink />}
      />
      {rows.length ? (
        <section className="status-list">
          {rows.map((item) => (
            <Link href={`/applications/${item.id}`} className="application-row application-row-link" key={item.id}>
              <div className="company-avatar">{item.company?.slice(0, 1).toUpperCase() || "J"}</div>
              <div className="row-info">
                <strong>{item.title}</strong>
                <span>{item.company}{item.location ? ` · ${item.location}` : ""}</span>
              </div>
              <span className="status-badge">{item.status}</span>
              <ArrowRight size={15} color="#9aa5b7" />
            </Link>
          ))}
        </section>
      ) : (
        <section className="placeholder-panel" style={{ textAlign: "center", padding: "56px 24px" }}>
          <span className="stat-icon" style={{ margin: "0 auto 15px", width: 44, height: 44 }}>
            <BriefcaseBusiness size={20} />
          </span>
          <h2>Your tracker starts here</h2>
          <p>Add a role to keep its description, status, and tailored drafts together in your browser cache.</p>
          <Link className="button button-primary button-small-main" href="/applications/new">
            <Plus size={16} /> Add your first application
          </Link>
        </section>
      )}
    </>
  );
}

export function GuestApplicationDetailView({ applicationId }: { applicationId: string }) {
  const router = useRouter();
  const [app, setApp] = useState<GuestApplication | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setApp(getGuestApplicationById(applicationId));
    setLoaded(true);
  }, [applicationId]);

  if (!loaded) return null;
  if (!app) {
    return (
      <section className="placeholder-panel" style={{ textAlign: "center", padding: "48px 24px" }}>
        <h2>Application not found</h2>
        <p>This guest application is no longer in your browser cache.</p>
        <Link href="/applications" className="button button-secondary">Back to applications</Link>
      </section>
    );
  }

  return (
    <>
      <Link href="/applications" className="back-home">
        <ArrowLeft size={15} /> Back to applications
      </Link>
      <PageHeading
        title={app.title}
        description={`${app.company}${app.location ? ` · ${app.location}` : ""} · ${app.status}`}
        action={
          <button
            type="button"
            className="button button-secondary button-small-main"
            onClick={() => {
              deleteGuestApplication(app.id);
              router.push("/applications");
            }}
          >
            <Trash2 size={14} /> Delete
          </button>
        }
      />
      {app.result ? (
        <TailoringEditor
          applicationId={app.id}
          initial={app.result}
          initialPageTarget={app.pageTarget}
          isGuest
        />
      ) : (
        <section className="panel">
          <h2 style={{ font: "700 16px Manrope,sans-serif", marginTop: 0 }}>Job description</h2>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, color: "var(--muted)", fontSize: 13 }}>
            {app.description || "No job description has been added yet."}
          </p>
          <Link href="/tailor" className="button button-primary button-small-main">
            Tailor a role <ArrowRight size={14} />
          </Link>
        </section>
      )}
    </>
  );
}
