import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Share2,
  Eye,
  PenTool,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  RotateCcw,
  Search
} from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';

type DocStatus = 'draft' | 'in_review' | 'signed';

interface DocSigner {
  name: string;
  email: string;
  role: 'investor' | 'entrepreneur';
  status: 'pending' | 'signed';
  signedAt?: string;
  signature?: string;
}

interface DocItem {
  id: number;
  name: string;
  type: string;
  size: string;
  lastModified: string;
  shared: boolean;
  status: DocStatus;
  description?: string;
  previewUrl?: string;
  fileType?: string;
  signers: DocSigner[];
  file?: File;
}

const initialDocuments: DocItem[] = [
  {
    id: 1,
    name: 'Pitch Deck 2024.pdf',
    type: 'PDF',
    size: '2.4 MB',
    lastModified: '2024-02-15',
    shared: true,
    status: 'signed',
    description: 'Investor pitch deck for Series A',
    signers: [
      {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'investor',
        status: 'signed',
        signedAt: '2024-02-15T10:20:00'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        role: 'entrepreneur',
        status: 'signed',
        signedAt: '2024-02-15T11:00:00'
      }
    ]
  },
  {
    id: 2,
    name: 'Financial Projections.xlsx',
    type: 'Spreadsheet',
    size: '1.8 MB',
    lastModified: '2024-02-10',
    shared: false,
    status: 'draft',
    signers: []
  },
  {
    id: 3,
    name: 'Business Plan.docx',
    type: 'Document',
    size: '3.2 MB',
    lastModified: '2024-02-05',
    shared: true,
    status: 'in_review',
    description: 'Business plan awaiting review',
    signers: [
      {
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        role: 'investor',
        status: 'signed',
        signedAt: '2024-02-06T09:30:00'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        role: 'entrepreneur',
        status: 'pending'
      }
    ]
  },
  {
    id: 4,
    name: 'Market Research.pdf',
    type: 'PDF',
    size: '5.1 MB',
    lastModified: '2024-01-28',
    shared: false,
    status: 'draft',
    signers: []
  }
];

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File, metadata: { title: string; type: string; description: string }) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'contract',
    description: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setSelectedFile(null);
    setFormData({ title: '', type: 'contract', description: '' });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    if (!formData.title) {
      setFormData((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^/.]+$/, '')
      }));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !formData.title) return;
    onUpload(selectedFile, formData);
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 overflow-y-auto">
      <div className="min-h-full flex items-start sm:items-center justify-center p-4 py-8">
        <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="bg-white border-b px-6 py-4 flex justify-between items-center flex-shrink-0">
            <h2 className="text-xl font-semibold text-gray-900">Upload Document</h2>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <CardBody className="flex-1 overflow-y-auto min-h-0">
              <div className="space-y-6">
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors"
                >
                  {selectedFile ? (
                    <div className="space-y-2">
                      <FileText size={48} className="mx-auto text-primary-600" />
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload size={48} className="mx-auto text-gray-400" />
                      <p className="text-sm font-medium text-gray-900">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PDF, DOC, DOCX, TXT up to 10MB
                      </p>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileSelect(file);
                    }}
                    className="hidden"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Document Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="e.g., Investment Agreement 2024"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Document Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, type: e.target.value }))
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    >
                      <option value="contract">Contract</option>
                      <option value="agreement">Agreement</option>
                      <option value="nda">NDA</option>
                      <option value="proposal">Proposal</option>
                      <option value="invoice">Invoice</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Add any additional notes or context..."
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </CardBody>

            <div className="bg-gray-50 px-6 py-4 border-t flex justify-end gap-3 flex-shrink-0">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={!selectedFile || !formData.title}>
                Upload Document
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  doc: DocItem | null;
}

const PreviewModal: React.FC<PreviewModalProps> = ({ isOpen, onClose, doc }) => {
  if (!isOpen || !doc) return null;

  const statusBadge = (status: DocStatus) => {
    if (status === 'draft') return <Badge variant="secondary">Draft</Badge>;
    if (status === 'in_review') return <Badge variant="warning">In Review</Badge>;
    return <Badge variant="success">Signed</Badge>;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 overflow-y-auto">
      <div className="min-h-full flex items-start sm:items-center justify-center p-4 py-8">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="bg-white border-b px-6 py-4 flex justify-between items-center flex-shrink-0">
            <div className="flex items-center gap-3">
              <FileText size={24} className="text-primary-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{doc.name}</h2>
                <p className="text-sm text-gray-600">
                  {doc.type} • {doc.size}
                </p>
              </div>
              {statusBadge(doc.status)}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <CardBody className="flex-1 overflow-y-auto">
            <div className="bg-gray-100 rounded-lg p-6 min-h-[500px]">
              <div className="bg-white shadow-lg max-w-3xl mx-auto p-10">
                <div className="text-center mb-8">
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {doc.name}
                  </h1>
                  <p className="text-sm text-gray-500">
                    Preview mode for {doc.type}
                  </p>
                </div>

                <div className="space-y-4 text-gray-700">
                  <p className="font-semibold">
                    Uploaded on {doc.lastModified}
                  </p>

                  <div className="space-y-2">
                    <p><strong>DOCUMENT SUMMARY:</strong></p>
                    <p className="ml-4">
                      This is a mock preview of the document section. In a real app,
                      this area can render PDF pages or document content.
                    </p>
                  </div>

                  {doc.description && (
                    <div className="space-y-2">
                      <p><strong>DESCRIPTION:</strong></p>
                      <p className="ml-4">{doc.description}</p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p><strong>STATUS:</strong> {doc.status.replace('_', ' ')}</p>
                  </div>
                </div>

                {doc.signers.length > 0 && (
                  <div className="mt-10 pt-6 border-t">
                    <h3 className="font-semibold text-gray-900 mb-4">Signers</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {doc.signers.map((signer, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <p className="font-medium text-gray-900">{signer.name}</p>
                          <p className="text-sm text-gray-500">{signer.email}</p>
                          <p className="text-xs text-gray-500 mt-1 capitalize">
                            Role: {signer.role}
                          </p>
                          <p className="text-xs text-gray-500 mt-1 capitalize">
                            Status: {signer.status}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardBody>

          <div className="bg-gray-50 px-6 py-4 border-t flex justify-end flex-shrink-0">
            <Button onClick={onClose}>Close</Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (signatureData: string) => void;
  docTitle?: string;
}

const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  onClose,
  onSave,
  docTitle
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
    setIsEmpty(true);
    setIsDrawing(false);
  }, [isOpen]);

  const getPoint = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    return { x, y };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    setIsDrawing(true);
    setIsEmpty(false);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true);
  };

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas || isEmpty) return;
    onSave(canvas.toDataURL('image/png'));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 overflow-y-auto">
      <div className="min-h-full flex items-start sm:items-center justify-center p-4 py-8">
        <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="bg-white border-b px-6 py-4 flex justify-between items-center flex-shrink-0">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Sign Document</h2>
              {docTitle && <p className="text-sm text-gray-600 mt-1">{docTitle}</p>}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <CardBody className="flex-1 overflow-y-auto">
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700 mb-2">
                  Draw your signature below.
                </p>
                <div className="border-2 border-gray-300 rounded-lg bg-white overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={700}
                    height={220}
                    className="w-full cursor-crosshair touch-none"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <Button variant="outline" leftIcon={<RotateCcw size={18} />} onClick={clear}>
                  Clear
                </Button>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button leftIcon={<PenTool size={18} />} onClick={save} disabled={isEmpty}>
                    Sign Document
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export const DocumentPage: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocItem[]>(initialDocuments);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSignatureOpen, setIsSignatureOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocItem | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | DocStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleUpload = (
    file: File,
    data: { title: string; type: string; description: string }
  ) => {
    const newDoc: DocItem = {
      id: Date.now(),
      name: `${data.title}${file.name.includes('.') ? `.${file.name.split('.').pop()}` : ''}`,
      type: data.type,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      lastModified: new Date().toISOString().split('T')[0],
      shared: false,
      status: 'draft',
      description: data.description,
      previewUrl: URL.createObjectURL(file),
      fileType: file.type,
      signers: [],
      file
    };

    setDocuments((prev) => [newDoc, ...prev]);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('Delete this document?')) return;
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const openPreview = (doc: DocItem) => {
    setSelectedDoc(doc);
    setIsPreviewOpen(true);
  };

  const openSign = (doc: DocItem) => {
    setSelectedDoc(doc);
    setIsSignatureOpen(true);
  };

  const handleSaveSignature = (signatureData: string) => {
    if (!selectedDoc) return;

    const currentSigner: DocSigner = {
      name: user?.name || 'Current User',
      email: user?.email || 'user@nexus.local',
      role: (user?.role as 'investor' | 'entrepreneur') || 'entrepreneur',
      status: 'signed',
      signedAt: new Date().toISOString(),
      signature: signatureData
    };

    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== selectedDoc.id) return doc;

        const signers = doc.signers.length
          ? doc.signers.map((s) => (s.email === currentSigner.email ? currentSigner : s))
          : [currentSigner];

        return {
          ...doc,
          status: 'signed',
          signers
        };
      })
    );
  };

  const statusBadge = (status: DocStatus) => {
    if (status === 'draft') return <Badge variant="secondary">Draft</Badge>;
    if (status === 'in_review') return <Badge variant="warning">In Review</Badge>;
    return <Badge variant="success">Signed</Badge>;
  };

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesStatus = filterStatus === 'all' ? true : doc.status === filterStatus;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        doc.name.toLowerCase().includes(q) ||
        doc.type.toLowerCase().includes(q) ||
        (doc.description || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [documents, filterStatus, searchQuery]);

  const stats = {
    total: documents.length,
    draft: documents.filter((d) => d.status === 'draft').length,
    inReview: documents.filter((d) => d.status === 'in_review').length,
    signed: documents.filter((d) => d.status === 'signed').length
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-600">Manage your startup's important files and contracts</p>
        </div>

        <Button leftIcon={<Upload size={18} />} onClick={() => setIsUploadOpen(true)}>
          Upload Document
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-blue-50 border border-blue-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full mr-4">
                <FileText size={20} className="text-blue-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-700">Total</p>
                <h3 className="text-2xl font-semibold text-blue-900">{stats.total}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-gray-50 border border-gray-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-full mr-4">
                <Clock size={20} className="text-gray-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Draft</p>
                <h3 className="text-2xl font-semibold text-gray-900">{stats.draft}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-amber-50 border border-amber-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-amber-100 rounded-full mr-4">
                <AlertCircle size={20} className="text-amber-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-amber-700">In Review</p>
                <h3 className="text-2xl font-semibold text-amber-900">{stats.inReview}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-green-50 border border-green-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full mr-4">
                <CheckCircle size={20} className="text-green-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-700">Signed</p>
                <h3 className="text-2xl font-semibold text-green-900">{stats.signed}</h3>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Storage / Filters */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <h2 className="text-lg font-medium text-gray-900">Storage</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Used</span>
                <span className="font-medium text-gray-900">12.5 GB</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full">
                <div className="h-2 bg-primary-600 rounded-full" style={{ width: '65%' }} />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Available</span>
                <span className="font-medium text-gray-900">7.5 GB</span>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Quick Access</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                    filterStatus === 'all'
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  All Documents
                </button>
                <button
                  onClick={() => setFilterStatus('draft')}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                    filterStatus === 'draft'
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Draft
                </button>
                <button
                  onClick={() => setFilterStatus('in_review')}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                    filterStatus === 'in_review'
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  In Review
                </button>
                <button
                  onClick={() => setFilterStatus('signed')}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                    filterStatus === 'signed'
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Signed
                </button>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Document List */}
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">All Documents</h2>
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </CardHeader>

            <CardBody>
              {filteredDocuments.length > 0 ? (
                <div className="space-y-2">
                  {filteredDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center p-4 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                    >
                      <div className="p-2 bg-primary-50 rounded-lg mr-4">
                        <FileText size={24} className="text-primary-600" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-gray-900 truncate">
                            {doc.name}
                          </h3>
                          {doc.shared && (
                            <Badge variant="secondary" size="sm">
                              Shared
                            </Badge>
                          )}
                          {statusBadge(doc.status)}
                        </div>

                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                          <span>{doc.type}</span>
                          <span>{doc.size}</span>
                          <span>Modified {doc.lastModified}</span>
                        </div>

                        {doc.signers.length > 0 && (
                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-xs text-gray-500">Signers:</span>
                            {doc.signers.map((signer, index) => (
                              <div key={index} className="flex items-center gap-1">
                                {signer.status === 'signed' ? (
                                  <CheckCircle size={14} className="text-green-500" />
                                ) : (
                                  <Clock size={14} className="text-gray-400" />
                                )}
                                <span className="text-xs text-gray-600">{signer.name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-2"
                          onClick={() => openPreview(doc)}
                          aria-label="Preview"
                          title="Preview"
                        >
                          <Eye size={18} />
                        </Button>

                        {doc.status !== 'signed' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-2"
                            onClick={() => openSign(doc)}
                            aria-label="Sign"
                            title="Sign Document"
                          >
                            <PenTool size={18} />
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-2"
                          aria-label="Download"
                          title="Download"
                        >
                          <Download size={18} />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-2"
                          aria-label="Share"
                          title="Share"
                        >
                          <Share2 size={18} />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-2 text-error-600 hover:text-error-700"
                          onClick={() => handleDelete(doc.id)}
                          aria-label="Delete"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No documents found</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {filterStatus !== 'all'
                      ? `No ${filterStatus.replace('_', ' ')} documents`
                      : 'Upload your first document to get started'}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUpload={handleUpload}
      />

      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        doc={selectedDoc}
      />

      <SignatureModal
        isOpen={isSignatureOpen}
        onClose={() => setIsSignatureOpen(false)}
        onSave={handleSaveSignature}
        docTitle={selectedDoc?.name}
      />
    </div>
  );
};

export const DocumentsPage = DocumentPage;