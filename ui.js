'use strict'
const $=id=>document.getElementById(id)
const list='  产品组  \n设计组\n\n产品组\n运营组\n设计组'
const contact='项目主页 https://example.org\n联系 team@example.org，或访问 https://example.org/docs。\n投稿 hello@example.org'
const defs={
 plain:['M↓','去 Markdown','去掉常见的标题、加粗和列表标记，保留代码块内容。','# 本周工作小结\n\n**已完成**\n- 整理用户反馈\n- 更新使用手册\n\n> 下周重点：优化导出体验。\n\n查看 [完整记录](https://example.org)'],
 pdf:['¶','合并 PDF 断行','合并段内断行，保留空行分隔的段落。请复核标题、列表与英文断词。','一段从 PDF 中复制的文字，\n可能会在页面边缘被截断，\n读起来不太连贯。\n\n保留段落之间的空行，\n让文字更易阅读。'],
 md:['▦','Excel → MD','从 Excel 复制多列普通文本，第一行用作 Markdown 表头。','项目\t负责人\t进度\n首页\t小林\t完成\n文档\t阿青\t进行中'],
 excel:['⇥','MD → Excel','将 Markdown 表格转为制表符分隔文本。粘贴进 Excel 前请检查来源和公式。','| 项目 | 负责人 | 进度 |\n| --- | --- | --- |\n| 首页 | 小林 | 完成 |\n| 文档 | 阿青 | 进行中 |'],
 trim:['↔','去首尾空格','删除每行首尾空白，也会删除制表符。',list],
 blank:['≡','删除空行','删除空行以及只含空白的行。',list],
 uniq:['≠','逐行去重','完全相同的行只保留第一次出现的内容。',list],
 sort:['A↓','按行排序','按中文和自然数字顺序升序排列。','文档 11\n文档 2\n文档 1'],
 url:['↗','提取网址','提取常见的 HTTP 和 HTTPS 链接并去重。',contact],
 mail:['@','提取邮箱','提取常见邮箱地址并去重。',contact],
 cn:['。','转中文标点','替换常用半角标点，跳过数字之间的标点。网址和代码也可能受到影响。','你好,今天的气温是 22.5 度!'],
 en:['.','转英文标点','将常见中文标点转换为半角标点。','Hello，PasteFlow！']
}
let steps=['plain'],sample=true
const src=$('source'),out=$('out')
function status(s,err=false){$('status').textContent=s;$('status').className=err?'error':''}
function count(s){return (s?s.split('\n').length:0)+' 行　·　'+Array.from(s).length+' 字符'}
let preview=true
const grids=[$('inputGrid'),$('outputGrid')]
const ruler=document.createElement('canvas').getContext('2d')
function spaceColumns(field,enabled){
  field.classList.toggle('tabular',enabled)
  if(!enabled){
    field.style.removeProperty('tab-size')
    return
  }
  // Measure only fields followed by a tab. Leave the actual TSV untouched.
  const font=getComputedStyle(field)
  const em=parseFloat(font.fontSize)
  ruler.font=font.fontSize+' '+font.fontFamily
  let widest=0
  const widths=new Map()
  for(const line of field.value.split('\n')){
    const cells=line.split('\t')
    for(let i=0;i<cells.length-1;i++){
      const text=cells[i]
      if(!widths.has(text))widths.set(text,ruler.measureText(text).width)
      widest=Math.max(widest,widths.get(text))
    }
  }
  field.style.tabSize=Math.ceil(Math.max(em*4.5,widest+em*1.4))+'px'
}
function displayTable(){
  const mode=steps.length===1 && ['md','excel'].includes(steps[0]) && out.value ? steps[0] : ''
  const text=mode==='md'?src.value:out.value
  const rows=mode?text.replace(/\n+$/,'').split('\n').map(r=>r.split('\t')):[]
  const available=mode && rows.length*rows[0].length<=6000
  const show=available&&preview
  $('view').hidden=!available
  $('view').textContent=show?'编辑 / 查看原始文本':'对齐预览'
  $('viewInfo').textContent=show?'表格预览 · 复制为 '+(mode==='md'?'Markdown':'Excel 制表符文本'):mode&&!available?'大表格使用原始文本视图':''
  $('linkOption').hidden=!steps.includes('plain')
  src.hidden=out.hidden=!!show
  spaceColumns(src,!show && steps[0]==='md' && src.value.includes('\t'))
  spaceColumns(out,!show && steps.includes('excel') && out.value.includes('\t'))
  grids.forEach((grid,index)=>{
    grid.hidden=!show
    grid.replaceChildren()
    if(!show)return
    const table=document.createElement('table')
    const markdown=(mode==='md')===Boolean(index)
    table.className=markdown?'markdown':''
    table.style.minWidth=(rows[0].length*98)+'px'
    for(const [i,row] of rows.entries()){
      const tr=table.insertRow()
      for(const value of row){
        const cell=document.createElement(i?'td':'th')
        cell.textContent=value
        tr.append(cell)
      }
    }
    grid.append(table)
    grid.scrollTop=grid.scrollLeft=0
  })
}
grids.forEach((grid,i)=>grid.onscroll=()=>{
  const other=grids[1-i]
  other.scrollLeft=grid.scrollLeft
  other.scrollTop=grid.scrollTop
})
function render(){
  $('tag').hidden=!sample
  $('inCount').textContent=count(src.value)
  out.value=''
  try{
    out.value=Flow(src.value,steps,{links:$('links').checked})
    status(src.value&&!out.value?'处理后没有内容，请检查原文或步骤。':sample?'当前为示例，按 Ctrl + V 可直接替换。':'原文保留，切换工具可重新处理。')
    if(steps.includes('excel') && /(?:^|[\n\t]) *[=+@-]/.test(out.value))
      status('有单元格可能被识别为公式，请先核对来源，再粘贴到文本格式的列中。',true)
  }catch(e){status(e.message,true)}
  displayTable()
  out.scrollTop=out.scrollLeft=0
  $('outCount').textContent=count(out.value)
  $('copy').disabled=$('download').disabled=!out.value
}
function update(){
  for(const b of $('tools').querySelectorAll('button')) b.setAttribute('aria-pressed',String(steps.includes(b.id)))
  $('steps').replaceChildren()
  steps.forEach((k,i)=>{
    if(i)$('steps').append(' → ')
    const b=document.createElement('button')
    b.textContent=(i+1)+'　'+defs[k][1]+'　×'
    b.title='移除此步骤'
    b.onclick=()=>{steps.splice(i,1);update()}
    $('steps').append(b)
  })
  $('hint').textContent=steps.length?defs[steps.at(-1)][2]:'请选择工具，或直接复制无格式纯文本。'
  if(sample)src.value=defs[steps[0]||'plain'][3]
  preview=true
  src.scrollTop=src.scrollLeft=0
  render()
}
for(const [k,[icon,name]] of Object.entries(defs)){
  const group={plain:'格式转换',trim:'按行整理',url:'提取与标点'}[k]
  if(group){const h=document.createElement('h2');h.textContent=group;$('tools').append(h)}
  const b=document.createElement('button'),i=document.createElement('i')
  i.textContent=icon;i.setAttribute('aria-hidden','true');b.id=k;b.append(i,name)
  b.onclick=()=>{
    steps=$('multi').checked?(steps.includes(k)?steps.filter(x=>x!==k):[...steps,k]):[k]
    update()
  }
  $('tools').append(b)
}
$('multi').onchange=()=>{if(!$('multi').checked)steps=steps.slice(-1);update()}
function edit(){
  preview=false
  displayTable()
  src.focus({preventScroll:true})
  if(sample)src.select()
}
$('view').onclick=()=>{if(preview)edit();else{preview=true;displayTable()}}
$('links').onchange=render
$('inputGrid').ondblclick=edit
src.oninput=e=>{sample=false;preview=e.inputType==='insertFromPaste';render()}
src.addEventListener('beforeinput',e=>{if(sample&&e.inputType?.startsWith('insert')&&!e.isComposing)src.select()})
src.addEventListener('compositionstart',()=>{if(sample)src.select()})
src.addEventListener('compositionend',()=>{sample=false;render()})
src.addEventListener('paste',()=>{if(sample)src.select()})
document.addEventListener('paste',e=>{
  if(e.target===src||e.target===out||$('confirm').open||$('report').open)return
  const text=e.clipboardData?.getData('text/plain')
  if(text){e.preventDefault();setInput(text)}
})
function setInput(s){if(s)discardUndo();sample=false;src.value=s;preview=true;render();if(!src.hidden)src.focus({preventScroll:true})}
let cleared=''
function discardUndo(){cleared='';$('undo').hidden=true}
$('clear').onclick=()=>{
  if(!sample && src.value){cleared=src.value;$('undo').hidden=false}
  setInput('')
}
$('undo').onclick=()=>{setInput(cleared);discardUndo()}
src.addEventListener('input',discardUndo)
$('example').onclick=()=>{
  discardUndo()
  if(!sample&&src.value){$('confirm').returnValue='';$('confirm').showModal()}
  else{sample=true;update()}
}
$('confirm').onclose=()=>{if($('confirm').returnValue==='yes'){sample=true;update()}}
$('paste').onclick=async()=>{
  try{const s=await navigator.clipboard.readText();if(s)setInput(s);else status('剪贴板没有纯文本。')}
  catch{edit();src.select();status('请按 Ctrl + V 粘贴。')}
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(out.value);status('已复制处理结果。')}
  catch{preview=false;displayTable();out.focus();out.select();status('已选中结果，请按 Ctrl + C 复制。')}
}
$('download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+out.value],{type:'text/plain;charset=utf-8'}))
  a.download='PasteFlow.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
update()

$('feedback').onclick=()=>{
  $('response').textContent=''
  $('report').showModal()
}
$('copyTemplate').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('template').value)
    $('response').textContent='已复制，请自行填写并发送。'
  }catch{
    $('template').focus()
    $('template').select()
    $('response').textContent='已选中，请手动复制。'
  }
}
