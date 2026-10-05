'use strict';
const TRIAL_QUESTION_LIMIT = 10;
const TRIAL_STORAGE_KEY = 'samantha-active-mirror-preview-v2-count';
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
let trialQuestionsUsed = 0;
let storageAvailable = true;
try {
  const stored = sessionStorage.getItem(TRIAL_STORAGE_KEY);
  if (stored !== null) {
    const parsed = Number(stored);
    trialQuestionsUsed = Number.isInteger(parsed) && parsed >= 0 && parsed <= TRIAL_QUESTION_LIMIT ? parsed : TRIAL_QUESTION_LIMIT;
  }
} catch { storageAvailable = false; }
const topicExamples = {
  decision: [
    'Start by naming the options and the one thing you most want this decision to protect: time, money, freedom, or something else. Which matters most to you?',
    'For each option, write one likely benefit and one cost you could genuinely accept. What difference becomes clearer when you see them side by side?',
    'Separate what you know from what you are assuming. What is one missing fact you could check before choosing?',
    'Imagine trying a small, reversible version of the choice. What would let you learn without committing to everything at once?'
  ],
  idea: [
    'Make the idea concrete: who is it for, and what one thing would it help them do? Start with one person and one useful result.',
    'What is the smallest version someone could actually try? Choose one feature that demonstrates the idea, then leave the extras for later.',
    'Before adding more, show the small version to someone who might use it. What question would help you learn whether it solved their problem?',
    'Define one observable sign that the idea is useful. What would someone do differently after trying it?'
  ],
  clarity: [
    'Give the thought one sentence. What is happening, what matters to you, and what would you like to change?',
    'What part of this is a fact, and what part is a worry or an assumption? Naming the difference can make the next question easier.',
    'Choose the part you can influence today. What is a small action that would make this a little less unclear?',
    'You do not need to solve the whole picture in one sitting. What would count as enough progress for today?',
    'What is one alternative explanation you have not considered yet? You can explore it without deciding that it is true.',
    'If you were helping a friend with this same situation, what would you ask them before offering advice?',
    'Which part deserves more information, and which part needs a choice? Try separating research from the decision itself.',
    'What would you like to preserve as you move forward: your time, a relationship, a value, or room to change your mind?',
    'Turn the next step into something specific enough to try. What will you do, and how will you know it helped?',
    'Before you finish, name one thing that is clearer and one question that remains open. Both can be useful outcomes.'
  ]
};
function makeExampleReply(question) {
  const lower = question.toLowerCase();
  if (/active\s*mirror|what is.*mirror|how.*mirror.*work/.test(lower)) {
    return 'Active Mirror is a personal AI workspace designed to help you think, write, compare, decide, and make a useful next output. Its approach puts your intent and choices first. This chat is a written example of the experience; it is not connected to the live Active Mirror service.';
  }
  const topic = /decid|decision|choose|choice|options/.test(lower) ? 'decision' : /idea|build|create|project|business|website/.test(lower) ? 'idea' : 'clarity';
  return topicExamples[topic][trialQuestionsUsed % topicExamples[topic].length];
}
function paintTrialState() {
  const remaining = TRIAL_QUESTION_LIMIT - trialQuestionsUsed;
  const complete = remaining === 0;
  document.getElementById('remaining-chip').textContent = `${remaining} ${remaining === 1 ? 'question' : 'questions'} left`;
  document.getElementById('trial-progress').setAttribute('aria-valuenow', String(trialQuestionsUsed));
  document.getElementById('trial-progress-fill').style.width = `${trialQuestionsUsed / TRIAL_QUESTION_LIMIT * 100}%`;
  document.getElementById('chat-status').textContent = complete ? '10 of 10 questions used · preview complete' : `${remaining} free ${remaining === 1 ? 'question' : 'questions'} left · written examples`;
  chatInput.disabled = complete;
  document.getElementById('chat-send').disabled = complete;
  document.getElementById('chat-starters').hidden = complete || trialQuestionsUsed > 0;
  document.getElementById('trial-complete').hidden = !complete;
  if (complete) chatInput.placeholder = 'Your 10-question preview is complete.';
  if (!storageAvailable) document.querySelector('.chat-privacy').textContent = 'Demo only. The counter is temporary in this page; refreshing may restart it. No payment is taken.';
}
function appendChatMessage(kind, label, text) {
  const message = document.createElement('div');
  message.className = `chat-message ${kind}`;
  const heading = document.createElement('span');
  heading.className = 'message-label';
  heading.textContent = label;
  const content = document.createElement('p');
  content.textContent = text;
  message.append(heading, content);
  chatMessages.append(message);
}
function askDemoQuestion(question) {
  if (typeof question !== 'string') throw new TypeError('Enter a question as text.');
  const clean = question.trim();
  if (!clean || clean.length > 1200) throw new Error('Please enter a question between 1 and 1,200 characters.');
  if (trialQuestionsUsed >= TRIAL_QUESTION_LIMIT) throw new Error('The 10-question preview is complete. The planned membership is not available for purchase; no payment is taken.');
  const reply = makeExampleReply(clean);
  appendChatMessage('user', 'YOU', clean);
  appendChatMessage('assistant', 'ACTIVE MIRROR · EXAMPLE REPLY', reply);
  trialQuestionsUsed += 1;
  try { sessionStorage.setItem(TRIAL_STORAGE_KEY, String(trialQuestionsUsed)); } catch { storageAvailable = false; }
  chatInput.value = '';
  chatInput.setCustomValidity('');
  paintTrialState();
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return {mode:'written_example',reply,questionsUsed:trialQuestionsUsed,questionsRemaining:TRIAL_QUESTION_LIMIT-trialQuestionsUsed,pricing:'planned_not_live',paymentTaken:false};
}
document.querySelectorAll('[data-starter]').forEach(button => {
  button.addEventListener('click', () => {
    if (trialQuestionsUsed >= TRIAL_QUESTION_LIMIT) return;
    chatInput.value = button.dataset.starter;
    chatInput.setCustomValidity('');
    chatInput.focus();
  });
});
chatForm.addEventListener('submit', event => {
  event.preventDefault();
  try { askDemoQuestion(chatInput.value); } catch (error) {
    if (trialQuestionsUsed >= TRIAL_QUESTION_LIMIT) { paintTrialState(); return; }
    chatInput.setCustomValidity(error.message);
    chatInput.reportValidity();
  }
});
chatInput.addEventListener('input', () => chatInput.setCustomValidity(''));
chatInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    if (!chatInput.disabled) chatForm.requestSubmit();
  }
});
if (trialQuestionsUsed > 0) {
  chatMessages.querySelector('p').textContent = trialQuestionsUsed === TRIAL_QUESTION_LIMIT
    ? 'Your 10-question demo is complete. Read about planned access below. Nothing has been charged.'
    : `Welcome back. You have ${TRIAL_QUESTION_LIMIT-trialQuestionsUsed} questions left in this demo tab. Earlier messages are not saved. What would you like to explore?`;
}
paintTrialState();
if (document.modelContext?.registerTool) {
  const lifecycle = new AbortController();
  const tools = [
    {name:'get_demo_trial_status',title:'Read demo question allowance',description:'Read the local demonstration counter and its example-response mode. This is not a paid-account entitlement.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,untrustedContentHint:false},execute:input=>{if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).length)throw new Error('Pass an empty object.');return {mode:'written_example',questionsUsed:trialQuestionsUsed,questionsRemaining:TRIAL_QUESTION_LIMIT-trialQuestionsUsed,pricing:'planned_not_live',paymentTaken:false};}},
    {name:'ask_demo_question',title:'Ask a preview question',description:'Add a question and a written example reply to the visible local demo, consuming one of its ten questions. No live AI request or payment occurs.',inputSchema:{type:'object',properties:{question:{type:'string',minLength:1,maxLength:1200}},required:['question'],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:true},execute:input=>{if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(key=>key!=='question'))throw new Error('Pass only a question field.');return askDemoQuestion(input.question);}}
  ];
  tools.forEach(tool => {
    try { Promise.resolve(document.modelContext.registerTool(tool,{signal:lifecycle.signal})).catch(()=>{}); } catch {}
  });
  window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true});
}
