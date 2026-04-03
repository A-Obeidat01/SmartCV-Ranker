import { useMemo, useState } from "react";
import {
  Brain,
  FileQuestion,
  FileText,
  Loader2,
  Server,
  Trophy,
  Upload,
} from "lucide-react";

export default function App() {
  const [baseUrl, setBaseUrl] = useState("http://127.0.0.1:8000");

  const [jobForm, setJobForm] = useState({
    job_title: "Job Title",
    job_description:
      "Job Description: A brief summary of the job responsibilities and requirements.",
    required_level: "junior",
    top_n: 3,
    question_type: "technical",
    questions_count: 5,
    evaluation_weights: {
      technical_skills: 40,
      relevant_projects: 25,
      experience: 20,
      education: 15,
    },
  });

  const [uploadFiles, setUploadFiles] = useState([]);
  const [jobResponse, setJobResponse] = useState(null);
  const [parseResponse, setParseResponse] = useState(null);
  const [evaluationResponse, setEvaluationResponse] = useState(null);
  const [rankingResponse, setRankingResponse] = useState(null);
  const [questionsResponse, setQuestionsResponse] = useState(null);
  const [error, setError] = useState("");
  const [loadingKey, setLoadingKey] = useState("");

  const endpoints = useMemo(
    () => ({
      job: `${baseUrl}/jobs/job-understanding`,
      upload: `${baseUrl}/upload/upload-cvs`,
      parse: `${baseUrl}/cvs/parse-all-cvs`,
      evaluate: `${baseUrl}/evaluation-llm/evaluate-candidates-llm`,
      rank: `${baseUrl}/ranking/rank-candidates-llm`,
      questions: `${baseUrl}/interview-questions/generate-interview-questions`,
    }),
    [baseUrl]
  );

  const isLoading = (key) => loadingKey === key;

  const callJsonEndpoint = async ({ key, url, method = "POST", body }) => {
    setError("");
    setLoadingKey(key);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail || data?.error || "Request failed"
        );
      }

      return data;
    } catch (err) {
      setError(err.message || "Something went wrong");
      return null;
    } finally {
      setLoadingKey("");
    }
  };

  const handleSaveJob = async () => {
    const data = await callJsonEndpoint({
      key: "job",
      url: endpoints.job,
      body: jobForm,
    });

    if (data) setJobResponse(data);
  };

  const handleParseCVs = async () => {
    const data = await callJsonEndpoint({
      key: "parse",
      url: endpoints.parse,
      method: "GET",
    });

    if (data) setParseResponse(data);
  };

  const handleEvaluate = async () => {
    const data = await callJsonEndpoint({
      key: "evaluate",
      url: endpoints.evaluate,
    });

    if (data) setEvaluationResponse(data);
  };

  const handleRank = async () => {
    const data = await callJsonEndpoint({
      key: "rank",
      url: endpoints.rank,
    });

    if (data) setRankingResponse(data);
  };

  const handleGenerateQuestions = async () => {
    const data = await callJsonEndpoint({
      key: "questions",
      url: endpoints.questions,
    });

    if (data) setQuestionsResponse(data);
  };

  const handleUpload = async () => {
    if (!uploadFiles.length) {
      setError("Please select at least one CV file.");
      return;
    }

    setError("");
    setLoadingKey("upload");

    try {
      const formData = new FormData();
      uploadFiles.forEach((file) => formData.append("files", file));

      const response = await fetch(endpoints.upload, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail || data?.error || "Upload failed"
        );
      }

      setParseResponse(data);
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setLoadingKey("");
    }
  };

  const SectionCard = ({ icon: Icon, title, description, children }) => (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/70 backdrop-blur-xl shadow-[0_0_30px_rgba(15,23,42,0.6)] transition duration-300 hover:-translate-y-1 hover:border-cyan-500/30 hover:shadow-[0_0_40px_rgba(34,211,238,0.12)]">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-cyan-500/10 bg-cyan-500/10 p-3">
            <Icon className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            {description ? (
              <p className="text-sm text-slate-400 mt-1">{description}</p>
            ) : null}
          </div>
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );

  const ActionButton = ({ onClick, loading, children, secondary = false }) => (
    <button
      onClick={onClick}
      disabled={loading}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium transition ${
        secondary
          ? "bg-slate-100 text-slate-800 hover:bg-slate-200"
          : "bg-slate-900 text-white hover:bg-slate-800"
      } disabled:opacity-60 disabled:cursor-not-allowed`}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
      {children}
    </button>
  );

  const JsonBox = ({ data }) => (
    <pre className="min-h-[320px] overflow-auto rounded-2xl bg-slate-950 p-4 text-sm text-slate-100 whitespace-pre-wrap">
      {data ? JSON.stringify(data, null, 2) : "No response yet."}
    </pre>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="relative overflow-hidden rounded-[36px] border border-slate-800 bg-[#050816] p-8 lg:p-10 shadow-[0_0_60px_rgba(59,130,246,0.12)]">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-32 left-10 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
            <div className="absolute top-20 right-0 h-80 w-80 rounded-full bg-blue-600/10 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-60 w-60 rounded-full bg-violet-500/10 blur-3xl" />
          </div>

          <div className="relative grid lg:grid-cols-[1.5fr_0.9fr] gap-8 items-start">
            <div>
              <div className="flex flex-wrap gap-3 mb-6">
                <span className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold tracking-wide text-cyan-200">
                  AI Hiring Assistant
                </span>

                <span className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-300">
                  FastAPI Backend
                </span>

                <span className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-300">
                  LLM Candidate Evaluation
                </span>

                <span className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-300">
                  Personalized Interview Questions
                </span>
              </div>

              <h1 className="max-w-4xl text-4xl lg:text-6xl font-black leading-tight text-white">
                Hire Better Candidates
                <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  With Obeidat Hire
                </span>
              </h1>

              <p className="mt-6 max-w-3xl text-base lg:text-lg leading-8 text-slate-300">
                Upload CVs, evaluate candidates with your local LLM workflow, rank the
                best profiles, and automatically generate personalized interview
                questions from one modern recruitment dashboard.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-5 py-4 backdrop-blur">
                  <p className="text-2xl font-bold text-white">1000+</p>
                  <p className="text-sm text-slate-400">Candidate CVs</p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-5 py-4 backdrop-blur">
                  <p className="text-2xl font-bold text-white">LLM</p>
                  <p className="text-sm text-slate-400">Candidate Evaluation</p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-5 py-4 backdrop-blur">
                  <p className="text-2xl font-bold text-white">Top N</p>
                  <p className="text-sm text-slate-400">Smart Ranking</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6 backdrop-blur-xl shadow-[0_0_40px_rgba(59,130,246,0.08)]">
              <div className="flex items-center gap-3 mb-5">
                <div className="rounded-2xl bg-cyan-500/10 p-3 border border-cyan-400/10">
                  <Server className="w-5 h-5 text-cyan-300" />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Backend Settings
                  </h2>
                  <p className="text-sm text-slate-400">
                    Configure your FastAPI endpoint before running the workflow.
                  </p>
                </div>
              </div>

              <input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://127.0.0.1:8000"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-4 text-white outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10"
              />

              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">
                  Active Endpoint
                </p>
                <p className="break-all text-sm text-cyan-300">{baseUrl}</p>
              </div>
            </div>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">
            <p className="font-semibold mb-1">Request Error</p>
            <p className="text-sm">{error}</p>
          </div>
        ) : null}

        <div className="grid gap-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <SectionCard
              icon={FileText}
              title="1) Job Requirements"
              description="This data is saved first and used by the backend workflow."
            >
              <div className="space-y-4">
                <input
                  value={jobForm.job_title}
                  onChange={(e) =>
                    setJobForm((prev) => ({
                      ...prev,
                      job_title: e.target.value,
                    }))
                  }
                  placeholder="Job title"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                />

                <textarea
                  value={jobForm.job_description}
                  onChange={(e) =>
                    setJobForm((prev) => ({
                      ...prev,
                      job_description: e.target.value,
                    }))
                  }
                  placeholder="Job description"
                  className="min-h-[180px] w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                />

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <select
                    value={jobForm.required_level}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        required_level: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10"
                  >
                    <option value="fresher">Fresh</option>
                    <option value="junior">Junior</option>
                    <option value="mid">Mid</option>
                    <option value="senior">Senior</option>
                  </select>

                  <input
                    type="number"
                    value={jobForm.top_n}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        top_n: Number(e.target.value),
                      }))
                    }
                    placeholder="Top N"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                  />

                  <select
                    value={jobForm.question_type}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        question_type: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/10"
                  >
                    <option value="behavioral">Behavioral</option>
                    <option value="technical">Technical</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>

                <input
                  type="number"
                  value={jobForm.questions_count}
                  onChange={(e) =>
                    setJobForm((prev) => ({
                      ...prev,
                      questions_count: Number(e.target.value),
                    }))
                  }
                  placeholder="Questions count"
                  className="w-full max-w-xs rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="number"
                    value={jobForm.evaluation_weights.technical_skills}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        evaluation_weights: {
                          ...prev.evaluation_weights,
                          technical_skills: Number(e.target.value),
                        },
                      }))
                    }
                    placeholder="Technical Skills Weight"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                  />

                  <input
                    type="number"
                    value={jobForm.evaluation_weights.relevant_projects}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        evaluation_weights: {
                          ...prev.evaluation_weights,
                          relevant_projects: Number(e.target.value),
                        },
                      }))
                    }
                    placeholder="Relevant Projects Weight"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                  />

                  <input
                    type="number"
                    value={jobForm.evaluation_weights.experience}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        evaluation_weights: {
                          ...prev.evaluation_weights,
                          experience: Number(e.target.value),
                        },
                      }))
                    }
                    placeholder="Experience Weight"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                  />

                  <input
                    type="number"
                    value={jobForm.evaluation_weights.education}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        evaluation_weights: {
                          ...prev.evaluation_weights,
                          education: Number(e.target.value),
                        },
                      }))
                    }
                    placeholder="Education Weight"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </div>

                <ActionButton
                  onClick={handleSaveJob}
                  loading={isLoading("job")}
                >
                  Save Job Understanding
                </ActionButton>
              </div>
            </SectionCard>

            <SectionCard
              icon={Brain}
              title="Job Response"
              description="The backend response after analyzing and storing the job."
            >
              <JsonBox data={jobResponse} />
            </SectionCard>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <SectionCard
              icon={Upload}
              title="2) Upload CVs"
              description="Send PDF or image CVs to the backend upload endpoint."
            >
              <div className="space-y-4">
                <input
                  type="file"
                  multiple
                  onChange={(e) =>
                    setUploadFiles(Array.from(e.target.files || []))
                  }
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3"
                />

                <p className="text-sm text-slate-500">
                  {uploadFiles.length
                    ? `${uploadFiles.length} file(s) selected.`
                    : "No files selected."}
                </p>

                <div className="flex flex-wrap gap-3">
                  <ActionButton
                    onClick={handleUpload}
                    loading={isLoading("upload")}
                  >
                    Upload CVs
                  </ActionButton>

                  <ActionButton
                    onClick={handleParseCVs}
                    loading={isLoading("parse")}
                    secondary
                  >
                    Parse Saved CVs
                  </ActionButton>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              icon={FileText}
              title="Parse / Upload Response"
              description="Shows uploaded or parsed CV data from the backend."
            >
              <JsonBox data={parseResponse} />
            </SectionCard>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <SectionCard
              icon={Brain}
              title="3) Evaluate Candidates"
              description="Runs the evaluation endpoint using the currently stored job."
            >
              <div className="space-y-4">
                <p className="text-sm text-slate-400 leading-7">
                  This step compares each parsed CV against the saved job title,
                  description, and required level.
                </p>

                <ActionButton
                  onClick={handleEvaluate}
                  loading={isLoading("evaluate")}
                >
                  Evaluate Candidates
                </ActionButton>
              </div>
            </SectionCard>

            <SectionCard icon={Brain} title="Evaluation Output">
              <JsonBox data={evaluationResponse} />
            </SectionCard>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <SectionCard
              icon={Trophy}
              title="4) Rank Candidates"
              description="Sort candidates by extracted score from the evaluation result."
            >
              <div className="space-y-4">
                <ActionButton
                  onClick={handleRank}
                  loading={isLoading("rank")}
                >
                  Rank Candidates
                </ActionButton>
              </div>
            </SectionCard>

            <SectionCard icon={Trophy} title="Ranking Output">
              <JsonBox data={rankingResponse} />
            </SectionCard>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <SectionCard
              icon={FileQuestion}
              title="5) Generate Interview Questions"
              description="Generate personalized interview questions for the top ranked candidates."
            >
              <div className="space-y-4">
                <ActionButton
                  onClick={handleGenerateQuestions}
                  loading={isLoading("questions")}
                >
                  Generate Questions
                </ActionButton>
              </div>
            </SectionCard>

            <SectionCard icon={FileQuestion} title="Questions Output">
              <JsonBox data={questionsResponse} />
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
}