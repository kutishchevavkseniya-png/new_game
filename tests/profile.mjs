import assert from 'node:assert/strict';
import {recordReading,readingProgress,restoreFinishedStories} from '../girls-generation-daily-claim-glints/profile.js';

const stories = [
  {id:'harbor', pages:Array(5)},
  {id:'silence', pages:Array(7)},
  {id:'summer', pages:Array(3)}
];
const [harbor,silence,summer] = stories;
const storage = new Map();
const save = (key,value)=>storage.set(key,String(value));
const saved = key=>storage.get(key)??null;
const pageFor = story=>Number(saved(story.id)??-1);
const progress = ()=>readingProgress(stories,pageFor,saved);
function read(story,page){
  const art=recordReading(story,page,{pageFor,saved,save});
  save(story.id,page);
  return art;
}

assert.equal(progress().count,3);
assert.equal(progress().xp,0);
assert.equal(progress().started,0);
assert.equal(read(harbor,0),'');
assert.equal(read(harbor,1),'');
assert.equal(progress().count,3);
assert.match(read(harbor,2),/добавлена в профиль/);
assert.equal(progress().count,4);
assert.equal(progress().xp,300);
assert.equal(progress().started,1);
read(harbor,1);
assert.doesNotMatch(read(harbor,2),/добавлена в профиль/);
assert.equal(progress().xp,300);
read(harbor,4);
save(harbor.id,-1);
assert.equal(progress().level,2);
assert.equal(progress().unlocked(3),true);

// A pre-gallery save can have a bookmark without a high-water mark.
save(silence.id,4);
assert.equal(progress().count,5);
read(silence,0);
assert.equal(progress().unlocked(4),true);
assert.equal(progress().unlocked(5),false);
assert.equal(read(summer,1),'');
assert.match(read(summer,2),/Две чашки/);
assert.equal(progress().count,6);
assert.equal(progress().started,3);
assert.equal(progress().xp,1300);
storage.clear();
save('silence-diary-v1',-1);
const migrate=()=>restoreFinishedStories(stories,s=>s.id==='silence'?'silence-diary-v1':s.id,saved,save);
migrate();
assert.equal(progress().started,1);
assert.equal(progress().xp,700);
assert.equal(progress().unlocked(4),true);
assert.equal(progress().count,4);
migrate();
assert.equal(progress().xp,700);
console.log('OK: scene thresholds, old bookmarks, completion, replay and XP');
