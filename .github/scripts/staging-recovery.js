/* This file is automatically added by @npmcli/template-oss. Do not edit. */

const assert = require('node:assert/strict')

module.exports = async (
  github,
  repo,
  { record, branch, sourceRunId, sourceAttempt, runAttempt, pendingLabels, confirmed },
) => {
  assert(confirmed === true, 'Confirm that npm has no existing stages for the selected versions before recovery')
  assert.equal(runAttempt, '1', 'Start a new recovery run instead of rerunning staging')
  for (const value of [sourceRunId, sourceAttempt]) {
    assert(
      typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)),
      'Recovery requires a positive source run ID and attempt',
    )
  }
  const repository = `${repo.owner}/${repo.repo}`
  assert(
    record &&
      record.repository === repository &&
      typeof branch === 'string' &&
      branch &&
      record.branch === branch &&
      record.runId === sourceRunId &&
      record.attempt === sourceAttempt &&
      /^[0-9a-f]{40}$/i.test(record.sha) &&
      record.registry === 'https://registry.npmjs.org/' &&
      record.verified === false,
    'Staging record does not match the requested repository, branch, run, and attempt',
  )
  assert(Array.isArray(record.releases) && record.releases.length, 'Staging record needs releases')
  const names = new Set()
  const releases = record.releases.map(release => {
    const fields = ['path', 'pkgName', 'version', 'tagName', 'publishTag']
    assert(
      release &&
        fields.every(field => typeof release[field] === 'string' && release[field]) &&
        release.sha === record.sha &&
        Number.isSafeInteger(release.prNumber) &&
        release.prNumber > 0 &&
        release.prNumber === record.releases[0].prNumber,
      'Each recovery release must identify the same source and release PR',
    )
    assert(
      release.stageId === undefined && ['planned', 'failed', 'unknown'].includes(release.state),
      'Cannot recover a record with existing stage IDs or completed uploads',
    )
    assert(!names.has(release.pkgName), `Duplicate recovery release for ${release.pkgName}`)
    names.add(release.pkgName)
    return Object.fromEntries([...fields, 'sha', 'prNumber'].map(field => [field, release[field]]))
  })
  const { data: run } = await github.rest.actions.getWorkflowRunAttempt({
    ...repo,
    run_id: Number(sourceRunId),
    attempt_number: Number(sourceAttempt),
  })
  assert(
    run.repository?.full_name === repository &&
      run.path === '.github/workflows/release.yml' &&
      run.event === 'push' &&
      run.status === 'completed' &&
      run.conclusion === 'failure' &&
      run.head_sha === record.sha &&
      run.head_branch === branch,
    'Recovery requires the original failed release.yml push attempt at the recorded source',
  )
  const { data: pr } = await github.rest.pulls.get({ ...repo, pull_number: releases[0].prNumber })
  const labels = pr.labels.map(label => (typeof label === 'string' ? label : label.name))
  assert(
    pr.merged_at &&
      pr.merge_commit_sha === record.sha &&
      pr.base.repo.full_name === repository &&
      pr.base.ref === branch &&
      Array.isArray(pendingLabels) &&
      pendingLabels.length &&
      pendingLabels.every(label => labels.includes(label)) &&
      labels.includes('autorelease: staging') &&
      !labels.includes('release-state:staged') &&
      !labels.includes('release-state:published'),
    'Recovery requires the original merged, unfinished release PR with no completed staging',
  )
  return releases
}
