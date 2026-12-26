import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

// Process only the rendered report, never the form or the consent controls.
export async function savePdf(root) {
  const doc = await PDFDocument.create();
  doc.setTitle('Mindful screening report');
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const chars = new Set(normal.getCharacterSet());
  const clean = value => Array.from(value.replace(/\s+/g, ' ').trim(),
    c => chars.has(c.codePointAt(0)) ? c : '').join('');
  const color = rgb(.14,.16,.28), accent = rgb(.28,.22,.61);
  let page, y;
  function nextPage() {
    page = doc.addPage([595,842]);
    page.drawRectangle({x:30,y:777,width:535,height:45,color:rgb(.93,.90,.99)});
    const sun = rgb(1,.85,.39);
    page.drawCircle({x:533,y:800,size:15,color:sun});
    for (const offset of [-6,6]) {
      page.drawSvgPath('M0 0 Q2 3 4 0',{x:531+offset,y:802,borderColor:color,borderWidth:1});
      page.drawCircle({x:533+offset*1.6,y:797,size:2.2,color:rgb(1,.56,.47)});
    }
    page.drawSvgPath('M0 0 Q4 5 8 0',{x:529,y:797,borderColor:color,borderWidth:1});
    page.drawText('Mindful   /   Screening report', {x:46,y:798,font:bold,size:13,color:accent});
    page.drawText('Private    ·    Page ' + doc.getPageCount(), {x:46,y:32,font:normal,size:9,color});
    y = 763;
  }
  function paragraph(text, heading) {
    const font = heading ? bold : normal, size = heading ? 13 : 10.5;
    const width = s => font.widthOfTextAtSize(s,size);
    let line = '';
    function write() {
      if (!line) return;
      if (y < 60) nextPage();
      page.drawText(line,{x:46,y,font,size,color:heading ? accent : color});
      y -= heading ? 19 : 15;
      line = '';
    }
    if (heading && y < 110) nextPage();
    if (heading) {
      page.drawRectangle({x:36,y:y-5,width:523,height:20,color:rgb(.88,.96,.93)});
    }
    for (let word of clean(text).split(' ')) {
      if (width(line + ' ' + word) > 501) write();
      while (width(word) > 501) {
        let cut = 1;
        while (width(word.slice(0,cut+1)) <= 501) cut++;
        line = word.slice(0,cut); write(); word = word.slice(cut);
      }
      line += (line ? ' ' : '') + word;
    }
    write();
    y -= 7;
  }
  nextPage();
  const blocks = 'h2,h3,h4,p,li,tr,small';
  for (const node of root.querySelectorAll(blocks)) {
    const detail = node.closest('details');
    if (node.closest('button, .individual-report__actions, [hidden]') || (!detail && !node.getClientRects().length)) continue;
    if (node.matches('li') && node.querySelector('p')) continue;
    const text = node.matches('tr') ? Array.from(node.cells, cell => cell.innerText).join(' — ') : detail ? node.textContent : node.innerText;
    if (text.trim()) paragraph(text, node.matches('h2,h3,h4'));
  }
  const bytes = await doc.save();
  if (!root.isConnected) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  link.download = 'Mindful-screening-report.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
