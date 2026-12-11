import test from 'node:test'
import assert from 'node:assert/strict'
import { trackerUrl } from '../lib/tracker.ts'

const PRODUCTION = 'https://tracker.example.org'

function withEnv(env, fn) {
  const saved = {
    NEXT_PUBLIC_TRACKER_URL: process.env.NEXT_PUBLIC_TRACKER_URL,
    NEXT_PUBLIC_LOCAL_TRACKER_URL: process.env.NEXT_PUBLIC_LOCAL_TRACKER_URL,
  }
  for (const key of Object.keys(saved)) {
    if (env[key] === undefined) delete process.env[key]
    else process.env[key] = env[key]
  }
  try {
    fn()
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
}

test('the deployed site sends to the production tracker', () => {
  withEnv({ NEXT_PUBLIC_TRACKER_URL: PRODUCTION, NEXT_PUBLIC_LOCAL_TRACKER_URL: 'http://127.0.0.1:9000' }, () => {
    assert.equal(trackerUrl('www.dash-ai.com'), PRODUCTION)
    assert.equal(trackerUrl('dash-ai.com'), PRODUCTION)
  })
})

test('a local site sends to the local tracker, never to production', () => {
  withEnv({ NEXT_PUBLIC_TRACKER_URL: PRODUCTION }, () => {
    assert.equal(trackerUrl('localhost'), 'http://127.0.0.1:8787')
    assert.equal(trackerUrl('127.0.0.1'), 'http://127.0.0.1:8787')
    assert.equal(trackerUrl('[::1]'), 'http://127.0.0.1:8787')
  })
})

test('the local tracker URL can be overridden', () => {
  withEnv({ NEXT_PUBLIC_TRACKER_URL: PRODUCTION, NEXT_PUBLIC_LOCAL_TRACKER_URL: 'http://127.0.0.1:9000' }, () => {
    assert.equal(trackerUrl('127.0.0.1'), 'http://127.0.0.1:9000')
  })
})

test('other hosts track nothing without a production tracker', () => {
  withEnv({}, () => {
    assert.equal(trackerUrl('192.168.1.20'), '')
    assert.equal(trackerUrl('www.dash-ai.com'), '')
  })
})
