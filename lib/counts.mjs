import {FREE_COUNT,SET_COUNT,CHALLENGE} from './topic-quiz.mjs'
export const ROUNDS=15
export const PER_ROUND=5
export const WRITTEN=ROUNDS*PER_ROUND
export const TOPIC_SIZE=FREE_COUNT+5+3*SET_COUNT+WRITTEN
export const format=n=>n.toLocaleString('en-UG')
export function counts(rows){
 const topics=rows.length
 return {topics,total:format(topics*TOPIC_SIZE),free:format(topics*FREE_COUNT),extra:format(topics*(TOPIC_SIZE-FREE_COUNT))}
}
export function following(series){
 if(!series)return CHALLENGE
 if(series===CHALLENGE)return CHALLENGE+1
 if(series===CHALLENGE+ROUNDS)return 1
 if(series===SET_COUNT)return null
 return series+1
}
export function titleFor(n){
 return n>CHALLENGE?'Practice set '+(n-CHALLENGE):n===CHALLENGE?'Topic challenge':n?'Drill '+n:'Free test'
}
