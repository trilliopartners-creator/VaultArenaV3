import React, { useState, useEffect } from "react";
import { GlassCard } from "./ui/GlassCard";
import { Button } from "./ui/Button";
import { Video, Upload, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { getAllPageHeaders, uploadVideo, deleteVideo, updatePageHeader, PageHeader } from "../lib/supabase";

const PAGE_NAMES: Record<string, string> = {
  home: "Accueil",
  arena: "Arena",
  classement: "Classement",
  membres: "Membres",
  profil: "Profil",
  prime: "Prime",
  regles: "Règles",
  video: "Vidéos",
  galerie: "Galerie",
  admin: "Admin",
  creator: "Creator"
};

export function VideoHeadersManager() {
  const [pageHeaders, setPageHeaders] = useState<PageHeader[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPage, setSelectedPage] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    loadPageHeaders();
  }, []);

  async function loadPageHeaders() {
    setLoading(true);
    const headers = await getAllPageHeaders();
    setPageHeaders(headers);
    setLoading(false);
  }

  async function handleToggleVideo(pageKey: string, currentState: boolean) {
    await updatePageHeader(pageKey, { is_video_active: !currentState });
    await loadPageHeaders();
  }

  async function handleDeleteVideo(pageKey: string, videoUrl: string) {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette vidéo ?")) {
      const success = await deleteVideo(pageKey, videoUrl);
      if (success) {
        await loadPageHeaders();
      }
    }
  }

  function handleOpenUpload(pageKey: string) {
    setSelectedPage(pageKey);
    setShowUploadModal(true);
  }

  function handleCloseUpload() {
    setSelectedPage(null);
    setShowUploadModal(false);
  }

  async function handleUploadComplete() {
    await loadPageHeaders();
    handleCloseUpload();
  }

  if (loading) {
    return (
      <GlassCard className="p-12 text-center">
        <Loader2 className="animate-spin mx-auto text-cyan-400 mb-4" size={48} />
        <p className="text-slate-400">Chargement des headers vidéo...</p>
      </GlassCard>
    );
  }

  return (
    <>
      <GlassCard className="p-6">
        <div className="mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
            <Video size={20} />
            Gestion des Headers Vidéo
          </h3>
          <p className="text-slate-400 text-sm">
            Uploadez et gérez les vidéos de présentation pour chaque page du site
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pageHeaders.map((header) => (
            <div
              key={header.page_key}
              className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 hover:border-slate-600 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-white font-bold">{PAGE_NAMES[header.page_key]}</h4>
                  <p className="text-slate-500 text-xs">/{header.page_key}</p>
                </div>
                {header.is_video_active ? (
                  <Eye className="text-emerald-400" size={20} />
                ) : (
                  <EyeOff className="text-slate-500" size={20} />
                )}
              </div>

              {header.video_url ? (
                <div className="mb-3">
                  <video
                    src={header.video_url}
                    className="w-full h-32 object-cover rounded-lg"
                    muted
                  />
                </div>
              ) : (
                <div className="mb-3 h-32 bg-slate-900 rounded-lg flex items-center justify-center">
                  <Video className="text-slate-600" size={32} />
                </div>
              )}

              <div className="space-y-2">
                <Button
                  variant="primary"
                  onClick={() => handleOpenUpload(header.page_key)}
                  className="w-full text-sm"
                >
                  <Upload size={16} />
                  {header.video_url ? "Changer vidéo" : "Upload vidéo"}
                </Button>

                {header.video_url && (
                  <div className="flex gap-2">
                    <Button
                      variant={header.is_video_active ? "ghost" : "secondary"}
                      onClick={() => handleToggleVideo(header.page_key, header.is_video_active)}
                      className="flex-1 text-xs"
                    >
                      {header.is_video_active ? "Désactiver" : "Activer"}
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => handleDeleteVideo(header.page_key, header.video_url!)}
                      className="text-xs px-3"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                )}
              </div>

              {header.uploaded_by && (
                <p className="text-slate-500 text-xs mt-2">
                  Uploadé par {header.uploaded_by}
                </p>
              )}
            </div>
          ))}
        </div>
      </GlassCard>

      {showUploadModal && selectedPage && (
        <UploadVideoModal
          pageKey={selectedPage}
          pageName={PAGE_NAMES[selectedPage]}
          onClose={handleCloseUpload}
          onUploadComplete={handleUploadComplete}
        />
      )}
    </>
  );
}

interface UploadVideoModalProps {
  pageKey: string;
  pageName: string;
  onClose: () => void;
  onUploadComplete: () => void;
}

function UploadVideoModal({ pageKey, pageName, onClose, onUploadComplete }: UploadVideoModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  function handleDrag(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }

  function handleFile(selectedFile: File) {
    const validTypes = ['video/mp4', 'video/webm'];
    const maxSize = 100 * 1024 * 1024;

    if (!validTypes.includes(selectedFile.type)) {
      alert("Format non supporté. Utilisez MP4 ou WEBM.");
      return;
    }

    if (selectedFile.size > maxSize) {
      alert("Fichier trop volumineux. Taille max : 100 MB");
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload() {
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    const videoUrl = await uploadVideo(file, pageKey, "Admin");

    clearInterval(interval);
    setUploadProgress(100);

    if (videoUrl) {
      setTimeout(() => {
        onUploadComplete();
      }, 500);
    } else {
      alert("Erreur lors de l'upload");
      setUploading(false);
      setUploadProgress(0);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 rounded-lg max-w-2xl w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Upload vidéo</h2>
            <p className="text-slate-400 text-sm">
              Page : <span className="text-white font-semibold">{pageName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
            disabled={uploading}
          >
            ✕
          </button>
        </div>

        {!file ? (
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragActive
                ? "border-cyan-400 bg-cyan-400/10"
                : "border-slate-700 hover:border-slate-600"
            }`}
          >
            <Upload className="mx-auto mb-4 text-slate-400" size={48} />
            <p className="text-white font-semibold mb-2">
              Glissez-déposez votre vidéo ici
            </p>
            <p className="text-slate-400 text-sm mb-4">ou</p>
            <label className="inline-block">
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={handleFileInput}
                className="hidden"
              />
              <span className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg cursor-pointer inline-block">
                Choisir un fichier
              </span>
            </label>
            <p className="text-slate-500 text-xs mt-4">
              Formats acceptés : MP4, WEBM • Taille max : 100 MB
            </p>
          </div>
        ) : (
          <div>
            <div className="bg-slate-800 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-3">
                <Video className="text-cyan-400" size={32} />
                <div className="flex-1">
                  <p className="text-white font-semibold">{file.name}</p>
                  <p className="text-slate-400 text-sm">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
                {!uploading && (
                  <button
                    onClick={() => setFile(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {uploading && (
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Upload en cours...</span>
                  <span className="text-cyan-400 font-bold">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-600 to-emerald-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={onClose}
                disabled={uploading}
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                variant="primary"
                onClick={handleUpload}
                disabled={uploading}
                className="flex-1"
              >
                {uploading ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    Upload...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Uploader
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
