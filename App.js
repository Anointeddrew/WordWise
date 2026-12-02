import React, { useMemo, useState } from 'react';
import { SafeAreaView, View, Text, ScrollView, TextInput, Pressable, StyleSheet, StatusBar, Alert } from 'react-native';
import * as Speech from 'expo-speech';
import { WORDS } from './data/words';

const PURPLE = '#6259DF';
function Button({title,onPress,secondary}) {
  return <Pressable onPress={onPress} style={[s.button,secondary&&s.buttonAlt]}><Text style={[s.buttonText,secondary&&s.buttonTextAlt]}>{title}</Text></Pressable>;
}
function Stat({value,label}) {
  return <View style={s.stat}><Text style={s.statValue}>{value}</Text><Text style={s.statLabel}>{label}</Text></View>;
}
function WordCard({item,saved,learned,onSave,onLearn,onSpeak}) {
  return <View style={s.card}>
    <View style={s.row}><View style={{flex:1}}><Text style={s.word}>{item.word}</Text><Text style={s.muted}>{item.type}</Text></View>
      <Pressable onPress={onSave}><Text style={s.star}>{saved?'★':'☆'}</Text></Pressable></View>
    <Text style={s.label}>MEANING</Text><Text style={s.body}>{item.meaning}</Text>
    <Text style={s.label}>EXAMPLE</Text><Text style={s.example}>“{item.example}”</Text>
    <Text style={s.muted}>Synonym: {item.synonym}</Text>
    <View style={s.row}><Button title="🔊 Listen" secondary onPress={onSpeak}/><Button title={learned?'✓ Learned':'Mark learned'} onPress={onLearn}/></View>
  </View>;
}
export default function App() {
 const [page,setPage]=useState('Home'),[id,setId]=useState(1),[query,setQuery]=useState('');
 const [favorites,setFavorites]=useState([]),[learned,setLearned]=useState([]);
 const [qIndex,setQIndex]=useState(0),[answer,setAnswer]=useState(null),[score,setScore]=useState(0);
 const current=WORDS.find(w=>w.id===id)||WORDS[0], qWord=WORDS[qIndex];
 const choices=useMemo(()=>{const pool=WORDS.filter(w=>w.id!==qWord.id),n=qWord.id;return [qWord,pool[(n*3)%pool.length],pool[(n*7+4)%pool.length],pool[(n*11+8)%pool.length]].sort((a,b)=>a.word.localeCompare(b.word));},[qWord]);
 const toggle=(setter,value)=>setter(old=>old.includes(value)?old.filter(x=>x!==value):[...old,value]);
 const speak=word=>Speech.speak(word,{language:'en-US',rate:0.85});
 const openWord=w=>{setId(w.id);setPage('Word');};
 const changeWord=step=>setId(old=>((old-1+step+WORDS.length)%WORDS.length)+1);
 const wordCard=<WordCard item={current} saved={favorites.includes(current.id)} learned={learned.includes(current.id)}
  onSave={()=>toggle(setFavorites,current.id)} onLearn={()=>toggle(setLearned,current.id)} onSpeak={()=>speak(current.word)}/>;
 let content;
 if(page==='Home') content=<View>
  <View style={s.hero}><Text style={s.kicker}>YOUR DAILY WORD HABIT</Text><Text style={s.heroTitle}>A better word can make a big difference.</Text>
   <Text style={s.heroCopy}>Discover useful English words, understand their meanings, and practise using them with confidence.</Text><Button title="Start learning →" onPress={()=>setPage('Learn')}/></View>
  <Text style={s.heading}>Your learning snapshot</Text><View style={s.row}><Stat value={WORDS.length} label="Words"/><Stat value={learned.length} label="Learned"/><Stat value={favorites.length} label="Saved"/></View>
  <Text style={s.heading}>Word of the moment</Text>{wordCard}<Button title="Next word" secondary onPress={()=>changeWord(1)}/>
 </View>;
 else if(page==='Learn') {
  const results=WORDS.filter(w=>(w.word+' '+w.meaning).toLowerCase().includes(query.toLowerCase()));
  content=<View><Text style={s.heading}>Explore words</Text><Text style={s.muted}>Search by word or meaning. Tap a result to study it.</Text>
   <TextInput value={query} onChangeText={setQuery} placeholder="Search vocabulary..." placeholderTextColor="#999" style={s.search}/>
   {results.map(w=><Pressable key={w.id} style={s.listItem} onPress={()=>openWord(w)}><View style={{flex:1}}><Text style={s.listWord}>{w.word}</Text><Text style={s.muted} numberOfLines={1}>{w.meaning}</Text></View><Text style={s.chevron}>›</Text></Pressable>)}
   {results.length===0&&<Text style={s.muted}>No matching words found.</Text>}</View>;
 } else if(page==='Word') content=<View><Pressable onPress={()=>setPage('Learn')}><Text style={s.back}>‹ Back to words</Text></Pressable>{wordCard}<View style={s.row}><Button title="Previous" secondary onPress={()=>changeWord(-1)}/><Button title="Next word" onPress={()=>changeWord(1)}/></View></View>;
 else if(page==='Favorites') {
  const items=WORDS.filter(w=>favorites.includes(w.id));
  content=<View><Text style={s.heading}>Saved words</Text><Text style={s.muted}>Your bookmarked words for revision.</Text>
   {items.map(w=><Pressable key={w.id} style={s.listItem} onPress={()=>openWord(w)}><View style={{flex:1}}><Text style={s.listWord}>{w.word}</Text><Text style={s.muted}>{w.meaning}</Text></View><Text style={s.star}>★</Text></Pressable>)}
   {items.length===0&&<Text style={s.muted}>No saved words yet. Tap the star on a word to bookmark it.</Text>}</View>;
 } else if(page==='Quiz') content=<View><Text style={s.heading}>Quick quiz</Text><Text style={s.muted}>Choose the word that matches the meaning.</Text>
  <View style={s.card}><Text style={s.kicker}>QUESTION {qIndex+1}</Text><Text style={s.question}>{qWord.meaning}</Text>
   {choices.map(w=><Pressable key={w.id} disabled={answer!==null} onPress={()=>{setAnswer(w.id);if(w.id===qWord.id)setScore(v=>v+1);}}
    style={[s.option,answer!==null&&w.id===qWord.id&&s.correct,answer===w.id&&w.id!==qWord.id&&s.incorrect]}><Text style={s.listWord}>{w.word}</Text></Pressable>)}
   {answer!==null&&<Text style={s.feedback}>{answer===qWord.id?'Correct! Well done.':'Correct answer: '+qWord.word}</Text>}
   <Text style={s.muted}>Correct answers this session: {score}</Text><Button title="Next question" onPress={()=>{setQIndex(v=>(v+1)%WORDS.length);setAnswer(null);}}/>
  </View></View>;
 else content=<View><Text style={s.heading}>Your progress</Text><Text style={s.muted}>Progress is kept while the app is open in this starter version.</Text>
  <View style={s.card}><Text style={s.progress}>{learned.length} / {WORDS.length}</Text><Text style={s.muted}>Words marked as learned</Text>
   <View style={s.track}><View style={[s.fill,{width:(learned.length/WORDS.length*100)+'%'}]}/></View><Text style={s.body}>{Math.round(learned.length/WORDS.length*100)}% completed</Text></View>
  <View style={s.row}><Stat value={favorites.length} label="Saved words"/><Stat value={score} label="Quiz score"/></View>
  <Button title="Reset progress" secondary onPress={()=>Alert.alert('Reset progress?','Clear favourites, learned words and quiz score?',[{text:'Cancel',style:'cancel'},{text:'Reset',style:'destructive',onPress:()=>{setFavorites([]);setLearned([]);setScore(0);}}])}/>
 </View>;
 const tabs=['Home','Learn','Favorites','Quiz','Progress'];
 return <SafeAreaView style={s.safe}><StatusBar barStyle="dark-content" backgroundColor="#fff"/>
  <View style={s.header}><View><Text style={s.brand}>WordWise</Text><Text style={s.tagline}>Build your vocabulary, one word at a time.</Text></View><Text style={s.badge}>✦ {learned.length} learned</Text></View>
  <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">{content}<Text style={s.footer}>WORDWISE · KEEP LEARNING EVERY DAY</Text></ScrollView>
  <View style={s.nav}>{tabs.map(t=><Pressable key={t} onPress={()=>setPage(t)} style={s.navItem}><Text style={[s.navText,(page===t||(page==='Word'&&t==='Learn'))&&s.active]}>{t}</Text></Pressable>)}</View>
 </SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:'#F7F7FC'},header:{paddingHorizontal:18,paddingTop:12,paddingBottom:13,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:'#ECECF4'},
 brand:{fontSize:24,fontWeight:'800',color:PURPLE},tagline:{fontSize:11,color:'#77778A',marginTop:2},badge:{fontSize:11,fontWeight:'700',color:PURPLE,backgroundColor:'#F0EFFF',padding:8,borderRadius:20},
 content:{padding:17,paddingBottom:26},hero:{backgroundColor:PURPLE,borderRadius:21,padding:21,marginBottom:22},kicker:{fontSize:10,fontWeight:'800',letterSpacing:1.2,color:'#BDB8FF',marginBottom:9},
 heroTitle:{fontSize:27,lineHeight:34,fontWeight:'800',color:'#fff',marginBottom:10},heroCopy:{fontSize:14,lineHeight:21,color:'#E8E6FF',marginBottom:17},
 heading:{fontSize:21,fontWeight:'800',color:'#202034',marginTop:8,marginBottom:8},muted:{fontSize:12,color:'#85859A',marginTop:4,marginBottom:8,lineHeight:18},
 row:{flexDirection:'row',gap:9,marginTop:10},stat:{flex:1,padding:13,backgroundColor:'#fff',borderRadius:14,borderWidth:1,borderColor:'#ECECF4'},statValue:{fontSize:23,fontWeight:'800',color:PURPLE},statLabel:{fontSize:11,color:'#77778A',marginTop:3},
 card:{backgroundColor:'#fff',borderRadius:18,padding:16,marginVertical:10,borderWidth:1,borderColor:'#ECECF4'},wordHeader:{flexDirection:'row',alignItems:'center',marginBottom:14},word:{fontSize:27,fontWeight:'800',color:'#202034'},star:{fontSize:26,color:PURPLE,paddingHorizontal:5},
 label:{fontSize:10,fontWeight:'800',letterSpacing:1,color:PURPLE,marginTop:8,marginBottom:5},body:{fontSize:14,lineHeight:21,color:'#454558'},example:{fontSize:14,lineHeight:21,color:'#454558',fontStyle:'italic'},synonym:{fontSize:12,color:'#85859A',marginTop:10},
 button:{flex:1,minHeight:44,borderRadius:12,backgroundColor:PURPLE,alignItems:'center',justifyContent:'center',paddingHorizontal:10,paddingVertical:10},buttonAlt:{backgroundColor:'#F0EFFF',borderWidth:1,borderColor:'#E1DFFF'},buttonText:{fontSize:13,fontWeight:'700',color:'#fff'},buttonTextAlt:{color:PURPLE},
 buttonRow:{flexDirection:'row',gap:9,marginTop:13},search:{backgroundColor:'#fff',borderRadius:12,borderWidth:1,borderColor:'#E6E6F0',padding:12,marginBottom:12,color:'#202034'},
 listItem:{flexDirection:'row',alignItems:'center',backgroundColor:'#fff',borderRadius:13,borderWidth:1,borderColor:'#ECECF4',padding:14,marginBottom:9},listWord:{fontSize:15,fontWeight:'800',color:'#25253A'},chevron:{fontSize:25,color:PURPLE,paddingLeft:8},
 back:{fontSize:14,fontWeight:'700',color:PURPLE,marginBottom:8},question:{fontSize:18,lineHeight:26,fontWeight:'700',color:'#25253A',marginBottom:16},
 option:{borderWidth:1,borderColor:'#E5E5EF',borderRadius:12,padding:14,marginBottom:9,backgroundColor:'#FAFAFD'},correct:{borderColor:'#2C9B68',backgroundColor:'#EAF8F1'},incorrect:{borderColor:'#C64B4B',backgroundColor:'#FFF0F0'},feedback:{fontWeight:'800',color:'#27845A',marginVertical:10},
 progress:{fontSize:32,fontWeight:'800',color:PURPLE},track:{height:10,borderRadius:8,backgroundColor:'#ECEBF8',overflow:'hidden',marginVertical:13},fill:{height:10,backgroundColor:PURPLE,borderRadius:8},
 footer:{textAlign:'center',fontSize:9,color:'#A0A0B0',letterSpacing:1.1,marginTop:27,marginBottom:8},nav:{flexDirection:'row',backgroundColor:'#fff',borderTopWidth:1,borderTopColor:'#ECECF4',paddingVertical:10,paddingHorizontal:2},
 navItem:{flex:1,alignItems:'center',paddingVertical:5},navText:{fontSize:10,fontWeight:'700',color:'#9292A4'},active:{color:PURPLE}
});
