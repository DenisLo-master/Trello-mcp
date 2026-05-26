import { onRequest } from 'firebase-functions/v2/https'
import type { Request, Response } from 'express'
import * as logger from 'firebase-functions/logger'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import type { TrelloApiResponse, TrelloMcpConfig } from './trelloApiTypes'
import { createTrelloMcpServer } from './trelloMcpServer'
import { resolveTrelloMcpClientConfig } from './trelloMcpRegistry'

type TrelloMcpHandlerDeps = {
  resolveClientConfig?: (
    headers: Record<string, unknown>
  ) => Promise<TrelloApiResponse<TrelloMcpConfig>>
  handleMcpRequest?: (
    req: Request,
    res: Response,
    config: TrelloMcpConfig
  ) => Promise<void>
}

const applyTrelloMcpCors = (res: Response): void => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, Accept, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID'
  )
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id, MCP-Protocol-Version')
}

const defaultHandleMcpRequest = async (
  req: Request,
  res: Response,
  config: TrelloMcpConfig
): Promise<void> => {
  const server = createTrelloMcpServer({ config })
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  })

  try {
    await server.connect(transport)
    await transport.handleRequest(req, res, req.body)
  } finally {
    await server.close().catch((error) => {
      logger.warn('trelloMcp: server close failed', error as Error)
    })
  }
}

export const createTrelloMcpHandler = (
  deps: TrelloMcpHandlerDeps = {}
) => {
  const resolveClientConfig = deps.resolveClientConfig ??
    (headers => resolveTrelloMcpClientConfig({ headers }))
  const handleMcpRequest = deps.handleMcpRequest ?? defaultHandleMcpRequest

  return async (req: Request, res: Response): Promise<void> => {
    applyTrelloMcpCors(res)

    if (req.method === 'OPTIONS') {
      res.status(204).end()
      return
    }

    if (req.method !== 'POST' && req.method !== 'GET') {
      res.status(405).json({ statusCode: 405, data: null, message: 'Method Not Allowed' })
      return
    }

    const configResponse = await resolveClientConfig(req.headers)
    if (configResponse.statusCode !== 200 || !configResponse.data) {
      res.status(configResponse.statusCode).json({
        statusCode: configResponse.statusCode,
        data: null,
        message: configResponse.message ?? 'Trello MCP configuration is unavailable',
      })
      return
    }

    try {
      await handleMcpRequest(req, res, configResponse.data)
    } catch (error) {
      logger.error('trelloMcp: request failed', error as Error)
      if (!res.headersSent) {
        res.status(500).json({
          statusCode: 500,
          data: null,
          message: 'Trello MCP request failed',
        })
      }
    }
  }
}

export const handleTrelloMcpRequest = createTrelloMcpHandler()

export const trelloMcp = onRequest({
  region: 'europe-west1',
  invoker: 'public',
  memory: '512MiB',
  cpu: 'gcf_gen1',
}, handleTrelloMcpRequest)
