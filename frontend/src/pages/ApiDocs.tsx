'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FaPlay, 
  FaCopy, 
  FaCheck, 
  FaExternalLinkAlt,
  FaLock,
  FaInfoCircle,
  FaArrowRight,
  FaChevronDown,
  FaChevronRight
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import Navigation from '../components/Navigation';

interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
  auth: boolean;
  parameters?: Array<{
    name: string;
    type: string;
    required: boolean;
    description: string;
    location: 'path' | 'query' | 'body';
  }>;
  requestBody?: {
    type: string;
    properties: Record<string, any>;
  };
  responses: Array<{
    code: number;
    description: string;
    example?: any;
  }>;
}

const ApiDocs: React.FC = () => {
  const [activeEndpoint, setActiveEndpoint] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['authentication', 'sweets']));

  const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:4000';

  const endpoints: ApiEndpoint[] = [
    {
      method: 'POST',
      path: '/api/auth/register',
      description: 'Register a new user account',
      auth: false,
      requestBody: {
        type: 'object',
        properties: {
          username: { type: 'string', description: 'Unique username' },
          password: { type: 'string', description: 'User password' }
        }
      },
      responses: [
        { code: 201, description: 'User registered successfully', example: { token: 'jwt_token_here' } },
        { code: 400, description: 'Invalid input' },
        { code: 409, description: 'User already exists' }
      ]
    },
    {
      method: 'POST',
      path: '/api/auth/login',
      description: 'Login with username and password',
      auth: false,
      requestBody: {
        type: 'object',
        properties: {
          username: { type: 'string', description: 'Username' },
          password: { type: 'string', description: 'Password' }
        }
      },
      responses: [
        { code: 200, description: 'Login successful', example: { token: 'jwt_token_here' } },
        { code: 401, description: 'Invalid credentials' }
      ]
    },
    {
      method: 'GET',
      path: '/api/sweets',
      description: 'Get all sweets in inventory',
      auth: true,
      responses: [
        { 
          code: 200, 
          description: 'List of all sweets',
          example: [
            { id: 1, name: 'Chocolate Bar', category: 'chocolate', price: 25.50, quantity: 100 },
            { id: 2, name: 'Gummy Bears', category: 'candy', price: 15.00, quantity: 50 }
          ]
        }
      ]
    },
    {
      method: 'POST',
      path: '/api/sweets',
      description: 'Add a new sweet to inventory',
      auth: true,
      requestBody: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Name of the sweet' },
          category: { type: 'string', description: 'Category of the sweet' },
          price: { type: 'number', description: 'Price of the sweet' },
          quantity: { type: 'number', description: 'Initial quantity in stock' },
          description: { type: 'string', description: 'Description of the sweet' },
          imageUrl: { type: 'string', description: 'URL of the sweet image' }
        }
      },
      responses: [
        { code: 201, description: 'Sweet created successfully' },
        { code: 400, description: 'Invalid input' }
      ]
    },
    {
      method: 'GET',
      path: '/api/sweets/search',
      description: 'Search sweets with filters',
      auth: true,
      parameters: [
        { name: 'name', type: 'string', required: false, description: 'Search by sweet name', location: 'query' },
        { name: 'category', type: 'string', required: false, description: 'Filter by category', location: 'query' },
        { name: 'minPrice', type: 'number', required: false, description: 'Minimum price filter', location: 'query' },
        { name: 'maxPrice', type: 'number', required: false, description: 'Maximum price filter', location: 'query' }
      ],
      responses: [
        { code: 200, description: 'List of matching sweets' }
      ]
    },
    {
      method: 'PUT',
      path: '/api/sweets/{id}',
      description: 'Update an existing sweet',
      auth: true,
      parameters: [
        { name: 'id', type: 'integer', required: true, description: 'Sweet ID', location: 'path' }
      ],
      requestBody: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Updated name' },
          category: { type: 'string', description: 'Updated category' },
          price: { type: 'number', description: 'Updated price' },
          quantity: { type: 'number', description: 'Updated quantity' },
          description: { type: 'string', description: 'Updated description' },
          imageUrl: { type: 'string', description: 'Updated image URL' }
        }
      },
      responses: [
        { code: 200, description: 'Sweet updated successfully' },
        { code: 404, description: 'Sweet not found' }
      ]
    },
    {
      method: 'DELETE',
      path: '/api/sweets/{id}',
      description: 'Delete a sweet from inventory',
      auth: true,
      parameters: [
        { name: 'id', type: 'integer', required: true, description: 'Sweet ID', location: 'path' }
      ],
      responses: [
        { code: 204, description: 'Sweet deleted successfully' },
        { code: 404, description: 'Sweet not found' }
      ]
    },
    {
      method: 'POST',
      path: '/api/sweets/{id}/purchase',
      description: 'Purchase a sweet (decrease quantity)',
      auth: true,
      parameters: [
        { name: 'id', type: 'integer', required: true, description: 'Sweet ID', location: 'path' }
      ],
      requestBody: {
        type: 'object',
        properties: {
          quantity: { type: 'number', description: 'Quantity to purchase' }
        }
      },
      responses: [
        { code: 200, description: 'Purchase successful' },
        { code: 400, description: 'Invalid quantity or insufficient stock' },
        { code: 404, description: 'Sweet not found' }
      ]
    },
    {
      method: 'POST',
      path: '/api/sweets/{id}/restock',
      description: 'Restock a sweet (admin only)',
      auth: true,
      parameters: [
        { name: 'id', type: 'integer', required: true, description: 'Sweet ID', location: 'path' }
      ],
      requestBody: {
        type: 'object',
        properties: {
          quantity: { type: 'number', description: 'Quantity to add to stock' }
        }
      },
      responses: [
        { code: 200, description: 'Restock successful' },
        { code: 400, description: 'Invalid quantity' },
        { code: 404, description: 'Sweet not found' }
      ]
    }
  ];

  const sections = [
    {
      id: 'authentication',
      title: 'Authentication',
      description: 'Endpoints for user registration and login',
      endpoints: endpoints.filter(e => e.path.includes('/auth/'))
    },
    {
      id: 'sweets',
      title: 'Sweets Management',
      description: 'CRUD operations for sweets inventory',
      endpoints: endpoints.filter(e => e.path.includes('/sweets') && !e.path.includes('/auth/'))
    }
  ];

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-green-100 text-green-800';
      case 'POST': return 'bg-blue-100 text-blue-800';
      case 'PUT': return 'bg-yellow-100 text-yellow-800';
      case 'DELETE': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const generateCurlCommand = (endpoint: ApiEndpoint) => {
    const url = `${API_BASE}${endpoint.path}`;
    let curl = `curl -X ${endpoint.method} "${url}"`;
    
    if (endpoint.auth) {
      curl += ` \\\n  -H "Authorization: Bearer YOUR_JWT_TOKEN"`;
    }
    
    if (endpoint.requestBody) {
      curl += ` \\\n  -H "Content-Type: application/json"`;
      curl += ` \\\n  -d '${JSON.stringify({
        username: 'example',
        password: 'password123',
        name: 'Example Sweet',
        category: 'chocolate',
        price: 25.50,
        quantity: 100
      }, null, 2)}'`;
    }
    
    return curl;
  };

  const generateJavaScriptCode = (endpoint: ApiEndpoint) => {
    const url = `${API_BASE}${endpoint.path}`;
    let code = `// ${endpoint.description}\n`;
    code += `const response = await fetch('${url}', {\n`;
    code += `  method: '${endpoint.method}',\n`;
    
    if (endpoint.auth) {
      code += `  headers: {\n`;
      code += `    'Authorization': 'Bearer YOUR_JWT_TOKEN',\n`;
      if (endpoint.requestBody) {
        code += `    'Content-Type': 'application/json'\n`;
      }
      code += `  },\n`;
    } else if (endpoint.requestBody) {
      code += `  headers: {\n`;
      code += `    'Content-Type': 'application/json'\n`;
      code += `  },\n`;
    }
    
    if (endpoint.requestBody) {
      code += `  body: JSON.stringify({\n`;
      code += `    // Add your data here\n`;
      code += `  })\n`;
    }
    
    code += `});\n`;
    code += `const data = await response.json();`;
    
    return code;
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(type);
      toast.success('Code copied to clipboard!');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      toast.error('Failed to copy code');
    }
  };

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isAdmin={true} onLogout={() => {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }} />
      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">API Documentation</h1>
            <p className="text-gray-600 text-lg">
              Complete API reference for the Sweet Shop Management System
            </p>
          </div>

        {/* Quick Start */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8"
        >
          <div className="flex items-start">
            <FaInfoCircle className="text-blue-500 text-xl mr-3 mt-1" />
            <div>
              <h2 className="text-xl font-semibold text-blue-800 mb-2">Quick Start</h2>
              <p className="text-blue-700 mb-4">
                All API endpoints require authentication except for registration and login. 
                Include the JWT token in the Authorization header for protected endpoints.
              </p>
              <div className="bg-blue-100 p-4 rounded-lg">
                <code className="text-sm">
                  Authorization: Bearer YOUR_JWT_TOKEN
                </code>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Base URL */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Base URL</h2>
          <div className="bg-gray-100 p-4 rounded-lg">
            <code className="text-lg font-mono">{API_BASE}</code>
          </div>
        </div>

        {/* API Sections */}
        {sections.map((section) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md mb-6"
          >
            <div
              className="p-6 border-b border-gray-200 cursor-pointer"
              onClick={() => toggleSection(section.id)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">{section.title}</h2>
                  <p className="text-gray-600 mt-1">{section.description}</p>
                </div>
                {expandedSections.has(section.id) ? (
                  <FaChevronDown className="text-gray-400" />
                ) : (
                  <FaChevronRight className="text-gray-400" />
                )}
              </div>
            </div>

            {expandedSections.has(section.id) && (
              <div className="p-6">
                {section.endpoints.map((endpoint, index) => (
                  <div key={index} className="mb-8 last:mb-0">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getMethodColor(endpoint.method)}`}>
                          {endpoint.method}
                        </span>
                        <code className="text-lg font-mono bg-gray-100 px-3 py-1 rounded">
                          {endpoint.path}
                        </code>
                        {endpoint.auth && (
                          <span className="flex items-center text-red-600 text-sm">
                            <FaLock className="mr-1" />
                            Auth Required
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => setActiveEndpoint(activeEndpoint === `${section.id}-${index}` ? null : `${section.id}-${index}`)}
                        className="text-blue-600 hover:text-blue-800 flex items-center"
                      >
                        {activeEndpoint === `${section.id}-${index}` ? 'Hide Details' : 'Show Details'}
                        <FaArrowRight className="ml-2" />
                      </button>
                    </div>

                    <p className="text-gray-700 mb-4">{endpoint.description}</p>

                    {activeEndpoint === `${section.id}-${index}` && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-6"
                      >
                        {/* Parameters */}
                        {endpoint.parameters && endpoint.parameters.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-3">Parameters</h4>
                            <div className="overflow-x-auto">
                              <table className="min-w-full bg-gray-50 rounded-lg">
                                <thead>
                                  <tr>
                                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
                                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Type</th>
                                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Location</th>
                                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Required</th>
                                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Description</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {endpoint.parameters.map((param, paramIndex) => (
                                    <tr key={paramIndex}>
                                      <td className="px-4 py-2 text-sm font-mono">{param.name}</td>
                                      <td className="px-4 py-2 text-sm">{param.type}</td>
                                      <td className="px-4 py-2 text-sm">{param.location}</td>
                                      <td className="px-4 py-2 text-sm">
                                        {param.required ? (
                                          <span className="text-red-600">Yes</span>
                                        ) : (
                                          <span className="text-gray-500">No</span>
                                        )}
                                      </td>
                                      <td className="px-4 py-2 text-sm">{param.description}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Request Body */}
                        {endpoint.requestBody && (
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-3">Request Body</h4>
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <pre className="text-sm overflow-x-auto">
                                <code>{JSON.stringify(endpoint.requestBody.properties, null, 2)}</code>
                              </pre>
                            </div>
                          </div>
                        )}

                        {/* Responses */}
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3">Responses</h4>
                          <div className="space-y-3">
                            {endpoint.responses.map((response, responseIndex) => (
                              <div key={responseIndex} className="flex items-start space-x-4">
                                <span className={`px-2 py-1 rounded text-sm font-medium ${
                                  response.code >= 200 && response.code < 300 
                                    ? 'bg-green-100 text-green-800'
                                    : response.code >= 400 
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {response.code}
                                </span>
                                <div className="flex-1">
                                  <p className="text-sm text-gray-700">{response.description}</p>
                                  {response.example && (
                                    <div className="mt-2 bg-gray-50 p-3 rounded">
                                      <pre className="text-xs overflow-x-auto">
                                        <code>{JSON.stringify(response.example, null, 2)}</code>
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Code Examples */}
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3">Code Examples</h4>
                          <div className="space-y-4">
                            {/* cURL Example */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-medium text-gray-700">cURL</h5>
                                <button
                                  onClick={() => copyToClipboard(generateCurlCommand(endpoint), `curl-${section.id}-${index}`)}
                                  className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
                                >
                                  {copiedCode === `curl-${section.id}-${index}` ? (
                                    <>
                                      <FaCheck className="mr-1" />
                                      Copied!
                                    </>
                                  ) : (
                                    <>
                                      <FaCopy className="mr-1" />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>
                              <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto">
                                <pre className="text-sm">
                                  <code>{generateCurlCommand(endpoint)}</code>
                                </pre>
                              </div>
                            </div>

                            {/* JavaScript Example */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-medium text-gray-700">JavaScript</h5>
                                <button
                                  onClick={() => copyToClipboard(generateJavaScriptCode(endpoint), `js-${section.id}-${index}`)}
                                  className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
                                >
                                  {copiedCode === `js-${section.id}-${index}` ? (
                                    <>
                                      <FaCheck className="mr-1" />
                                      Copied!
                                    </>
                                  ) : (
                                    <>
                                      <FaCopy className="mr-1" />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>
                              <div className="bg-gray-900 text-blue-400 p-4 rounded-lg overflow-x-auto">
                                <pre className="text-sm">
                                  <code>{generateJavaScriptCode(endpoint)}</code>
                                </pre>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ))}

        {/* Interactive API Tester */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <div className="flex items-center mb-4">
            <FaPlay className="text-green-500 text-xl mr-3" />
            <h2 className="text-xl font-semibold text-gray-800">Interactive API Tester</h2>
          </div>
          <p className="text-gray-600 mb-6">
            Test API endpoints directly from this documentation. 
            <a 
              href={`${API_BASE}/api-docs`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 ml-2 inline-flex items-center"
            >
              Open Swagger UI <FaExternalLinkAlt className="ml-1" />
            </a>
          </p>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">
              For a more interactive experience, use the Swagger UI interface which allows you to:
            </p>
            <ul className="list-disc list-inside text-sm text-gray-600 mt-2 space-y-1">
              <li>Test endpoints directly in the browser</li>
              <li>View request/response schemas</li>
              <li>Authenticate and use real API calls</li>
              <li>Download OpenAPI specification</li>
            </ul>
          </div>
        </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ApiDocs;
