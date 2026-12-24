const test=require('node:test'),assert=require('node:assert/strict'),flow=require('./flow.js')
const cases=[
 ['plain','# 标题\n**内容**\n- 网址 [首页](https://example.org)','标题\n内容\n• 网址首页(https://example.org)'],
 ['plain','查看   [ 完整记录 ](https://example.org)  详情','查看完整记录(https://example.org)详情'],
 ['plain','See [the guide](https://e.org/a_(b)) now','See the guide (https://e.org/a_(b)) now'],
 ['plain','[详情](https://a.org/__x__)','详情(https://a.org/__x__)'],
 ['plain','查看 [详情](url)，费用 (含税) 80 元','查看详情(url)，费用 (含税) 80 元'],
 ['plain','~~~js\n**code**\n~~~','**code**'],
 ['pdf','这是\r\n一段。\r\n\r\nNew\nYork','这是一段。\n\nNew York'],
 ['md','姓名\t备注\n甲\tA|B','| 姓名 | 备注 |\n| --- | --- |\n| 甲 | A\\|B |'],
 ['md excel','姓名\t路径\t备注\n甲\tC:\\a\tA|B\n乙\t\t','姓名\t路径\t备注\n甲\tC:\\a\tA|B\n乙\t\t'],
 ['trim blank uniq',' a \n \nb\na\n','a\nb'],
 ['sort','X12\nX3','X3\nX12'],
 ['mail','a@x.org、a@x.org, b+tag@y.cn','a@x.org\nb+tag@y.cn'],
 ['url','来看 https://example.org，https://example.org','https://example.org'],
 ['cn','今天,3.14!','今天，3.14！'],
 ['en','是，否？','是,否?'],
 ['uniq','',''],
 ['','a\r\nb','a\nb']
]
for(const [keys,src,expected] of cases)test(keys||'raw',()=>assert.equal(flow(src,keys?keys.split(' '):[]),expected))
test('invalid tables',()=>{
 assert.throws(()=>flow('A\tB\nC',['md']),/列数/)
 assert.throws(()=>flow('A|B\nC|D',['excel']),/表头/)
 assert.throws(()=>flow('A\tB\n"x\ny"\tZ',['md']),/引号/)
})
test('只保留链接文字',()=>{
 assert.equal(flow('查看 [完整记录](https://example.org)',['plain'],{links:false}),'查看完整记录')
})
test('网址保留配对括号并去除 Markdown 结尾',()=>{
 assert.equal(flow('[文档](https://example.org/a_(b))',['url']),'https://example.org/a_(b)')
})
test('行内代码不被格式化',()=>{
 assert.equal(flow('`**x**` 与 **正文**',['plain']),'**x** 与 正文')
})
test('保留空白列与公式原文',()=>{
 const text='甲\t乙\t丙\n\t=1+2\t'
 assert.equal(flow(text,['md','excel']),text)
})
test('未闭合的表格字段',()=>{
 assert.throws(()=>flow('甲\t乙\n1\t"2',['md']),/引号/)
})
test('所有工具都能处理空文本',()=>{
 for(const k of 'plain pdf md excel trim blank uniq sort url mail cn en'.split(' '))assert.equal(flow('',[k]),'')
})
