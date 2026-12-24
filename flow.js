'use strict'
const Flow = (() => {
  const unique = items => [...new Set(items)].join('\n')
  const lines = s => s.split('\n')
  function plain(s,{links=true}={}) {
    let fence = ''
    const out = []
    for (let line of lines(s)) {
      if (fence) {
        if (line.trim() === fence) fence = ''
        else out.push(line)
        continue
      }
      const m = line.match(/^ {0,3}(\x60{3,}|~{3,})/)
      if (m) { fence = m[1]; continue }
      if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) continue
      const saved=[]
      let marker='\u0000'
      while(line.includes(marker))marker+='\u0001'
      const keep=text=>marker+saved.push(text)+marker
      out.push(line.replace(/^(?:\s*>\s?)+/,'').replace(/^ {0,3}#{1,6}\s+/,'')
        .replace(/\x60([^\x60]+)\x60/g,(_,code)=>keep(code))
        .replace(/^(\s*)[-+*]\s+/,'$1• ')
        .replace(/((?<![ \t])[ \t]*)(!?)\[([^\]\[]*)\]\(((?:[^()]|\([^()]*\))*)\)([ \t]*)/g,
          (all,left,img,label,url,right,pos,str)=>{
            label=label.trim()
            url=url.trim()
            const han=/\p{Script=Han}/u
            const before=str[pos-1]||''
            const after=str.slice(pos+all.length,pos+all.length+1)
            if(han.test(before)&&han.test(label[0]||''))left=''
            if(han.test(after)&&han.test(label.at(-1)||''))right=''
            const address=img||!links||!url||label===url?'':keep(label?(han.test(label)?'':' ')+'('+url+')':url)
            return left+label+address+right
          })
        .replace(/(\*\*|__|~~)(.+?)\1/g,'$2')
        .replace(/\*([^*\s](?:[^*]*?[^*\s])?)\*/g,'$1')
        .replace(/(^|\s)_([^_]+)_(?=\s|$)/g,'$1$2')
        .replace(new RegExp(marker+'(\\d+)'+marker,'g'),(_,i)=>saved[i-1]))
    }
    return out.join('\n')
  }
  function pdf(s) {
    return s.split(/\n[ \t]*\n+/).map(block => lines(block).map(t=>t.trim()).reduce((a,b)=>{
      if (!a || !b) return a+b
      if (/^(?:[•●▪]|[-*]\s|\d+[.、)]\s)/.test(b)) return a+'\n'+b
      return a+(/[\p{Script=Han}，。？！；：、“（]$/u.test(a)||/^[\p{Script=Han}，。？！；：、”）]/u.test(b)||a.endsWith('-')?'':' ')+b
    },'')).join('\n\n')
  }
  function table(s, toMD) {
    if (!s.trim()) return ''
    const rows=lines(s.replace(/\n+$/,''))
    if (toMD && /(?:^|[\t\n])"/.test(s)) throw Error('暂不支持带引号的 Excel 字段，请先检查单元格内的换行和制表符。')
    const data=rows.map(line => {
      if (toMD) return line.split('\t').map(x=>x.replace(/\\/g,'\\\\').replace(/\|/g,'\\|'))
      const parts=['']
      for(let i=0;i<line.length;i++){
        const c=line[i]
        if(c==='\\' && ['|','\\'].includes(line[i+1])) parts[parts.length-1]+=line[++i]
        else if(c==='|') parts.push('')
        else parts[parts.length-1]+=c
      }
      if(line.trimStart().startsWith('|')) parts.shift()
      if(parts.at(-1)?.trim()==='' && line.trimEnd().endsWith('|')) parts.pop()
      return parts.map(x=>x.trim())
    })
    const n=data[0].length
    if (!n || (toMD && n<2)) throw Error('请从 Excel 复制至少两列，列之间需要制表符。')
    if(data.some(r=>r.length!==n)) throw Error('各行列数不同，请检查空行、分隔符或单元格内换行。')
    if(toMD){
      data.splice(1,0,Array(n).fill('---'))
      return data.map(r=>'| '+r.join(' | ')+' |').join('\n')
    }
    if(!data[1]?.every(x=>/^:?-{3,}:?$/.test(x))) throw Error('未找到 Markdown 表头分隔行，请参考示例。')
    data.splice(1,1)
    if(data.flat().some(x=>x.includes('\t'))) throw Error('单元格内有制表符，无法可靠分列。')
    return data.map(r=>r.join('\t')).join('\n')
  }
  const cn=',.!?;:()', zh='，。！？；：（）'
  function urls(s){
    const found=s.match(/https?:\/\/[^\s<>"'，。！？；、（）【】]+/gi)||[]
    return unique(found.map(value=>{
      let end=value.replace(/[.,;!?]+$/,'')
      for(const [open,close] of [['(',')'],['[',']']]){
        const extra=end.split(close).length-end.split(open).length
        let n=0
        while(n<extra && end.at(-1-n)===close)n++
        if(n)end=end.slice(0,-n)
      }
      return end
    }))
  }
  const actions={
    plain,pdf,md:s=>table(s,true),excel:s=>table(s,false),
    trim:s=>lines(s).map(t=>t.trim()).join('\n'),
    blank:s=>lines(s).filter(t=>t.trim()).join('\n'),
    uniq:s=>unique(lines(s)),
    sort:s=>lines(s).sort(new Intl.Collator('zh-CN',{numeric:true}).compare).join('\n'),
    url:urls,
    mail:s=>unique(s.match(/[\w.+%-]+@[\w.-]+\.[a-z]{2,}/gi)||[]),
    cn:s=>s.replace(/[,.!?;:()]/g,(c,i)=>/\d/.test(s[i-1])&&/\d/.test(s[i+1])?c:zh[cn.indexOf(c)]),
    en:s=>s.replace(/[，。！？；：（）]/g,c=>cn[zh.indexOf(c)])
  }
  return (s,steps,options)=>steps.reduce((v,key)=>actions[key](v,options),s.replace(/\r\n?/g,'\n'))
})()
if(typeof module!=='undefined') module.exports=Flow
