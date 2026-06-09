import React from 'react';
import { X, Download, FileText, Printer, Share2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardBody } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface DocumentSigner {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  signedAt?: Date;
  signature?: string;
}

interface Document {
  id: string;
  title: string;
  type: string;
  fileType: string;
  size: string;
  uploadedBy: string;
  uploadedAt: Date;
  status: string;
  signers: DocumentSigner[];
  description?: string;
}

interface DocumentPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  document: Document | null;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  isOpen,
  onClose,
  document
}) => {
  if (!isOpen || !document) return null;

  const getStatusBadge = () => {
    switch (document.status) {
      case 'draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'in_review':
        return <Badge variant="warning">In Review</Badge>;
      case 'signed':
        return <Badge variant="success">Signed</Badge>;
      case 'rejected':
        return <Badge variant="danger">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-white border-b px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <FileText size={24} className="text-primary-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{document.title}</h2>
              <p className="text-sm text-gray-600">
                {document.fileType.toUpperCase()} • {document.size}
              </p>
            </div>
            {getStatusBadge()}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <CardBody className="flex-1 overflow-y-auto">
          <div className="bg-gray-100 rounded-lg p-8 min-h-[600px]">
            <div className="bg-white shadow-lg max-w-3xl mx-auto p-12">
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {document.type === 'contract' ? 'INVESTMENT CONTRACT' : document.title.toUpperCase()}
                  </h1>
                  <p className="text-gray-600">Document ID: {document.id}</p>
                </div>

                <div className="space-y-4 text-gray-700">
                  <p className="font-semibold">AGREEMENT made on {new Date(document.uploadedAt).toLocaleDateString()}</p>
                  
                  <div className="space-y-2">
                    <p><strong>BETWEEN:</strong></p>
                    <p className="ml-4">Party A (Investor)</p>
                    <p className="ml-4">Party B (Entrepreneur)</p>
                  </div>

                  <div className="space-y-2">
                    <p><strong>WHEREAS:</strong></p>
                    <p className="ml-4">
                      This document represents a legally binding agreement between the parties mentioned above.
                      The terms and conditions outlined herein shall govern the relationship and obligations
                      of both parties.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p><strong>TERMS AND CONDITIONS:</strong></p>
                    <ol className="ml-8 space-y-2 list-decimal">
                      <li>Investment amount and equity distribution shall be as agreed upon by both parties.</li>
                      <li>The entrepreneur agrees to use funds solely for business development purposes.</li>
                      <li>Regular financial reporting shall be provided on a quarterly basis.</li>
                      <li>Both parties agree to maintain confidentiality of proprietary information.</li>
                      <li>This agreement shall be governed by applicable laws and regulations.</li>
                    </ol>
                  </div>

                  {document.description && (
                    <div className="space-y-2">
                      <p><strong>ADDITIONAL NOTES:</strong></p>
                      <p className="ml-4">{document.description}</p>
                    </div>
                  )}
                </div>

                {document.signers.length > 0 && (
                  <div className="mt-12 pt-8 border-t-2 border-gray-300">
                    <div className="grid grid-cols-2 gap-8">
                      {document.signers.map((signer) => (
                        <div key={signer.id} className="space-y-2">
                          <p className="font-semibold text-sm text-gray-600">
                            {signer.role === 'investor' ? 'INVESTOR' : 'ENTREPRENEUR'}
                          </p>
                          {signer.status === 'signed' && signer.signature ? (
                            <div className="border-b-2 border-gray-800 pb-2">
                              <img src={signer.signature} alt="Signature" className="h-16" />
                            </div>
                          ) : (
                            <div className="border-b-2 border-gray-300 pb-2 h-16 flex items-center justify-center">
                              <span className="text-sm text-gray-400">Pending Signature</span>
                            </div>
                          )}
                          <p className="text-sm">{signer.name}</p>
                          <p className="text-xs text-gray-500">{signer.email}</p>
                          {signer.signedAt && (
                            <p className="text-xs text-gray-500">
                              Signed: {new Date(signer.signedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardBody>

        <div className="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" leftIcon={<Download size={16} />}>
              Download
            </Button>
            <Button variant="outline" size="sm" leftIcon={<Printer size={16} />}>
              Print
            </Button>
            <Button variant="outline" size="sm" leftIcon={<Share2 size={16} />}>
              Share
            </Button>
          </div>
          <Button onClick={onClose}>Close</Button>
        </div>
      </Card>
    </div>
  );
};