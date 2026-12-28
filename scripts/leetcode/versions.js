import { checkElem, languages, addLeadingZeros, formatStats, getDifficulty, LeetHubError } from './util.js';

/*
 * LeetCode's current UI. Every field below comes from the submissionDetails query that
 * init() runs, so nothing is scraped from the page after the submission is found.
 */
function LeetCodeV2() {
  this.submissionData;
  this.submissionId;
  this.difficulty;
  this.progressSpinnerElementId = 'leethub_progress_elem';
  this.progressSpinnerElementClass = 'leethub_progress';
  this.injectSpinnerStyle();
}
LeetCodeV2.prototype.init = async function () {
  const submissionId = this.submissionId;

  // Query for getting the solution runtime and memory stats, the code, the coding language, the question id, question title and question difficulty
  const submissionDetailsQuery = {
    query:
      '\n    query submissionDetails($submissionId: Int!) {\n  submissionDetails(submissionId: $submissionId) {\n    runtime\n    runtimeDisplay\n    runtimePercentile\n    runtimeDistribution\n    memory\n    memoryDisplay\n    memoryPercentile\n    memoryDistribution\n    code\n    timestamp\n    statusCode\n    lang {\n      name\n      verboseName\n    }\n    question {\n      questionId\n    questionFrontendId\n    title\n    titleSlug\n    content\n    difficulty\n  topicTags {\n    name\n    slug\n    }\n   }\n    notes\n    topicTags {\n      tagId\n      slug\n      name\n    }\n    runtimeError\n  }\n}\n    ',
    variables: { submissionId: submissionId },
    operationName: 'submissionDetails',
  };
  const submissionDetailsOptions = {
    method: 'POST',
    headers: {
      cookie: document.cookie, // required to authorize the API request
      'content-type': 'application/json',
    },
    body: JSON.stringify(submissionDetailsQuery),
  };
  const submissionData = await fetch('https://leetcode.com/graphql/', submissionDetailsOptions)
    .then(res => res.json())
    .then(res => res?.data?.submissionDetails);
  if (!submissionData?.question?.titleSlug) {
    throw new LeetHubError('SubmissionDetailsNotFound');
  }
    
  if (!submissionData.question.questionFrontendId) {
    // Without the number the folder would be named "undefined-<slug>".
    throw new LeetHubError('QuestionFrontendIdNotFound');
  }

  this.submissionData = submissionData;
};
LeetCodeV2.prototype.findCode = function () {
  const code = this.getCode();
  if (!code) {
    throw new LeetHubError('SolutionCodeNotFound');
  }

  return code;
};
LeetCodeV2.prototype.getCode = function () {
  return this.submissionData.code;
};
/** @returns {languages} */
LeetCodeV2.prototype.getLanguageExtension = function () {
  return languages[this.submissionData.lang.verboseName];
};
LeetCodeV2.prototype.getProblemNameSlug = function () {
  const slugTitle = this.submissionData.question.titleSlug;
  const qNum = this.submissionData.question.questionFrontendId;

  return addLeadingZeros(qNum + '-' + slugTitle);
};
LeetCodeV2.prototype.getSuccessStateAndUpdate = function () {
  const successTag = document.querySelectorAll('[data-e2e-locator="submission-result"]');
  if (checkElem(successTag)) {
    successTag[0].classList.add('marked_as_success');
    return true;
  }
  return false;
};
LeetCodeV2.prototype.parseStats = function () {
  const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const data = this.submissionData;
  return formatStats(
    data.runtimeDisplay,
    round2(data.runtimePercentile),
    data.memoryDisplay,
    round2(data.memoryPercentile)
  );
};
LeetCodeV2.prototype.parseQuestion = function () {
  const { question } = this.submissionData;
  const questionUrl = window.location.href.split('/submissions')[0];
  const qTitle = `${question.questionFrontendId}. ${question.title}`;
  this.difficulty = getDifficulty(question.difficulty);

  // The README for each problem
  return `<h2><a href="${questionUrl}">${qTitle}</a></h2><h3>${this.difficulty}</h3><hr>${question.content}`;
};
LeetCodeV2.prototype.startSpinner = function () {
  let elem = document.getElementById('leethub_progress_anchor_element');
  if (!elem) {
    elem = document.createElement('span');
    elem.id = 'leethub_progress_anchor_element';
    elem.style = 'margin-right: 20px;padding-top: 2px;';
  }
  elem.innerHTML = `<div id="${this.progressSpinnerElementId}" class="${this.progressSpinnerElementClass}"></div>`;
  this.insertToAnchorElement(elem);
};
LeetCodeV2.prototype.injectSpinnerStyle = function () {
  const style = document.createElement('style');
  style.textContent = `.${this.progressSpinnerElementClass} {pointer-events: none;width: 2.0em;height: 2.0em;border: 0.4em solid transparent;border-color: #eee;border-top-color: #3E67EC;border-radius: 50%;animation: loadingspin 1s linear infinite;} @keyframes loadingspin { 100% { transform: rotate(360deg) }}`;
  document.head.append(style);
};
LeetCodeV2.prototype.insertToAnchorElement = function (elem) {
  // No spinner on Explore pages yet.
  if (document.URL.startsWith('https://leetcode.com/explore/')) {
    return;
  }
  // TODO: target within the Run and Submit div regardless of UI position of submit button
  let target = document.querySelector('[data-e2e-locator="submission-result"]').parentElement;
  if (target) {
    elem.className = 'runcode-wrapper__8rXm';
    target.appendChild(elem);
  }
};
/** Only Accepted submissions (statusCode 10) are synced. */
LeetCodeV2.prototype.isAccepted = function () {
  return this.submissionData?.statusCode === 10;
};
LeetCodeV2.prototype.clearSpinner = function () {
  document.getElementById(this.progressSpinnerElementId)?.remove();
};
/** Turns the spinner into a tick in the given colour. */
LeetCodeV2.prototype.mark = function (color) {
  const elem = document.getElementById(this.progressSpinnerElementId);
  if (elem) {
    elem.className = '';
    elem.style = `display: inline-block;transform: rotate(45deg);height:24px;width:12px;border-bottom:7px solid ${color};border-right:7px solid ${color};`;
  }
};
LeetCodeV2.prototype.markUploaded = function () {
  this.mark('#78b13f');
};
LeetCodeV2.prototype.markUploadFailed = function () {
  this.mark('red');
};

export { LeetCodeV2 };
