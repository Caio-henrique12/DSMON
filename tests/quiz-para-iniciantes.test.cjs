'use strict';
// Run: node --test tests/quiz-para-iniciantes.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const context = { window: {} };
vm.createContext(context);
for (const file of ['js/quiz-bank.js', 'js/educational-questions.js'])
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
const bank = context.window.DSMONBeginnerQuizQuestions;
const biome = context.window.DSMONEducationalQuestions;
const expected = { easy: [22, 8], medium: [20, 8], hard: [20, 4] };
for (const [level, [totalBase, totalBiome]] of Object.entries(expected)) {
  test(`${level}: todas as perguntas foram preservadas em quantidade e reescritas`, () => {
    assert.equal(bank[level].length, totalBase);
    assert.equal(biome[level].length, totalBiome);
    const prompts = new Set();
    for (const question of [...bank[level], ...biome[level]]) {
      assert.equal(typeof question.text, 'string');
      assert.ok(question.text.length > 8 && question.text.length <= 110, question.text);
      assert.ok(question.explanation && question.explanation.length > 20, question.text);
      assert.ok(question.options && question.options.length === 4, question.text);
      assert.ok(Number.isInteger(question.correct) && question.correct >= 0 && question.correct < 4);
      assert.equal(new Set(question.options).size, 4, question.text);
      assert.ok(!prompts.has(question.text), `Pergunta duplicada: ${question.text}`);
      prompts.add(question.text);
      if (level === 'hard') {
        assert.ok(Array.isArray(question.answers) && question.answers.length > 0);
        assert.ok(question.answers.includes(question.options[question.correct]), question.text);
        assert.ok(question.hint && question.hint.length > 10);
      }
    }
  });
}
test('3 níveis de save continuam com os mesmos IDs e bônus', () => {
  const quiz = fs.readFileSync(path.join(root, 'js/quiz.js'), 'utf8');
  for (const id of ['easy', 'medium', 'hard']) assert.match(quiz, new RegExp(id + ':'));
  assert.match(quiz, /quizDifficulty\s*=\s*currentLevel/);
  assert.match(quiz, /quizModifiers/);
  assert.match(quiz, /const QUESTIONS = window\.DSMONBeginnerQuizQuestions/);
});
test('página carrega banco antes do mecanismo e mantém os modos de resposta', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.indexOf('js/quiz-bank.js') < html.indexOf('js/quiz.js'));
  for(const id of ['quizAnswerMode', 'quizAnswerInput', 'quizChoices', 'quizQteClock'])
    assert.ok(html.includes(`id="${id}"`), id);
});
