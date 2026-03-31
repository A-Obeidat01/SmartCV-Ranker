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
    job_title: "Backend Developer",
    job_description:
      "Looking for a Backend Developer with experience in Python, FastAPI, SQL, Docker, REST APIs, and clean architecture.",
    required_level: "junior",
    top_n: 3,
    question_type: "technical",
    questions_count: 5,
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
    <div className="rounded-3xl bg-white shadow-sm border border-slate-200">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-100 p-3">
            <Icon className="w-5 h-5 text-slate-700" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            {description ? (
              <p className="text-sm text-slate-500 mt-1">{description}</p>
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
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid lg:grid-cols-[1.5fr_0.9fr] gap-6">
          <div className="rounded-3xl bg-white shadow-lg border border-slate-200 p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="rounded-full bg-slate-900 text-white px-4 py-1.5 text-xs font-medium">
                AI Hiring Assistant
              </span>
              <span className="rounded-full bg-slate-100 text-slate-700 px-4 py-1.5 text-xs font-medium">
                FastAPI Backend
              </span>
              <span className="rounded-full bg-slate-100 text-slate-700 px-4 py-1.5 text-xs font-medium">
                LLM Evaluation
              </span>
              <span className="rounded-full bg-slate-100 text-slate-700 px-4 py-1.5 text-xs font-medium">
                Interview Questions
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900 mb-3">
              Recruitment Dashboard
            </h1>

            <p className="text-slate-600 leading-7 max-w-3xl">
              Save the job requirements, upload candidate CVs, parse them,
              evaluate each candidate with the LLM, rank the results, and
              generate personalized interview questions from one interface.
            </p>
          </div>

          <div className="rounded-3xl bg-white shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-2xl bg-slate-100 p-3">
                <Server className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Backend Settings
                </h2>
                <p className="text-sm text-slate-500">
                  Set your API base URL before using the workflow.
                </p>
              </div>
            </div>

            <input
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
            />

            <p className="mt-3 text-sm text-slate-500 break-all">{baseUrl}</p>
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
                  <input
                    value={jobForm.required_level}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        required_level: e.target.value,
                      }))
                    }
                    placeholder="junior / mid / senior"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                  />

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

                  <input
                    value={jobForm.question_type}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        question_type: e.target.value,
                      }))
                    }
                    placeholder="technical / behavioral / mixed"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                  />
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
                <p className="text-sm text-slate-600 leading-7">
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