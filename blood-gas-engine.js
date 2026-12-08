
// v0.8.11j - Blood gas interpretation
const BG_FIELDS=[
  {id:'sample',label:'Loại mẫu',unit:'',type:'select',options:['Động mạch','Tĩnh mạch','Mao mạch'].map(value=>({value,label:value}))},
  {id:'age',label:'Nhóm tuổi',unit:'',type:'select',options:['28 ngày đến dưới 18 tuổi','Sơ sinh dưới 28 ngày','Từ 18 tuổi'].map(value=>({value,label:value}))},
  {id:'ph',label:'pH',unit:'',min:6,max:8},
  {id:'pco2',label:'PCO₂',unit:'mmHg'},
  {id:'hco3',label:'HCO₃ thực tế',unit:'mmol/L'},
  {id:'course',label:'Diễn biến nếu đã xác định',unit:'',type:'select',optional:true,options:['Cấp','Mạn','Không rõ'].map(value=>({value,label:value}))},
  ...[
    ['na','Natri','mmol/L'],
    ['cl','Clo','mmol/L'],
    ['albumin','Albumin','g/L'],
    ['agRef','AG trung tâm tham chiếu labo','mmol/L'],
    ['agUpper','AG giới hạn trên labo','mmol/L'],
    ['pao2','PaO₂','mmHg'],
    ['fio2','FiO₂','%',{min:21,max:100}],
    ['spo2','SpO₂','%',{min:1,max:100}],
    ['paw','Áp lực đường thở trung bình','cmH₂O'],
    ['lactate','Lactate','mmol/L',{allowZero:true}],
    ['be','Base excess','mmol/L',{allowZero:true,allowNegative:true}],
    ['k','Kali','mmol/L']
  ].map(([id,label,unit,extra])=>({id,label,unit,optional:true,...extra})),
  {id:'imv',label:'Thở máy xâm nhập',unit:'',type:'select',optional:true,options:['Có','Không'].map(value=>({value,label:value}))}
];

function bgAnalyze(raw){
  const v=Object.create(null);
  for(const f of BG_FIELDS){
    const limits=f.type==='select'?f:{
      max:1000000,
      ...(!f.allowZero&&!f.allowNegative?{min:0.001}:{}),
      ...f
    };
    const p=calcParse(raw?.[f.id],limits);
    if(p.status==='ok'&&typeof p.value==='number'&&Math.abs(p.value)>1000000){
      return {status:'invalid',field:f.label};
    }
    if(p.status==='missing'&&f.optional) continue;
    if(p.status!=='ok') return {status:p.status,field:f.label};
    v[f.id]=p.value;
  }
  const steps=[],conclusions=[];
  const add=(title,text)=>steps.push({title,text});
  const fmt=n=>Number(n.toFixed(3)).toString();
  const has=(...ids)=>ids.every(id=>v[id]!==undefined);
  const finish=(status,conclusion)=>({status,values:v,steps,conclusion});
  if(v.sample!=='Động mạch'||v.age!=='28 ngày đến dưới 18 tuổi'){
    add('1. Phạm vi','Chỉ hỗ trợ tự diễn giải khí máu động mạch ở trẻ ngoài giai đoạn sơ sinh đến dưới 18 tuổi.');
    return finish('unsupported','Ngoài phạm vi thuật toán; cần đánh giá theo loại mẫu và tuổi.');
  }
  // Bước 1. Kiểm tra tính nhất quán
  const predicted=6.1+Math.log10(v.hco3/(0.03*v.pco2));
  const diff=Math.abs(v.ph-predicted);
  add('1. Kiểm tra tính nhất quán',
    `pH nhập ${fmt(v.ph)}; pH tính ${fmt(predicted)}; sai lệch ${fmt(diff)}.`);
  if(!Number.isFinite(predicted)||diff>0.05){
    return finish('inconsistent','Dữ liệu không nhất quán; kiểm tra mẫu, đơn vị và HCO₃ thực tế. Chưa kết luận.');
  }
  // Bước 2. Đánh giá pH
  const {ph,pco2:p,hco3:h}=v;
  const acid=ph<7.35,alk=ph>7.45;
  add('2. Đánh giá pH',
    acid?'Toan máu':
    alk?'Kiềm máu':
    'pH trong khoảng tham chiếu 7,35–7,45; không loại trừ rối loạn.');
  // Bước 3. Nhận diện rối loạn nguyên phát
  const modes=[];
  if(acid){
    if(h<24)modes.push('MA');
    if(p>40)modes.push('RA');
  }else if(alk){
    if(h>24)modes.push('MK');
    if(p<40)modes.push('RK');
  }else{
    if(h<22)modes.push('MA');
    if(h>26)modes.push('MK');
    if(p>45)modes.push('RA');
    if(p<35)modes.push('RK');
  }
  const names={
    MA:'Toan chuyển hóa',
    MK:'Kiềm chuyển hóa',
    RA:'Toan hô hấp',
    RK:'Kiềm hô hấp'
  };
  if(modes.length===0){
    add('3. Rối loạn nguyên phát','Chưa xác định rối loạn nguyên phát rõ qua ba thông số.');
    conclusions.push('Chưa thấy kiểu rối loạn rõ qua pH, PCO₂ và HCO₃; không loại trừ rối loạn kín đáo.');
  }else if(modes.length>1){
    const same=acid||alk;
    add('3. Rối loạn nguyên phát',same
      ?'Hai thành phần cùng chiều pH: '+modes.map(m=>names[m]).join(' và ')
      :'Có nhiều hướng giải thích; chưa xác định duy nhất rối loạn nguyên phát.');
    conclusions.push(same
      ?'Gợi ý phối hợp '+modes.map(m=>names[m].toLowerCase()).join(' và ')
      :'pH trong khoảng tham chiếu nhưng các thành phần bất thường; chưa xác định duy nhất rối loạn nguyên phát.');
  }else{
    add('3. Rối loạn nguyên phát','Gợi ý '+names[modes[0]].toLowerCase()+'.');
    conclusions.push('Gợi ý '+names[modes[0]].toLowerCase()+'.');
  }
  // Bước 4. Đánh giá bù trừ
  for(const mode of modes){
    let ranges=[],actual,unit,lowName,highName;
    if(mode==='MA'||mode==='MK'){
      actual=p;
      unit='mmHg';
      lowName='kiềm hô hấp';
      highName='toan hô hấp';
      if(mode==='MA'){
        ranges=[['Winter',1.5*h+6,1.5*h+10]];
      }else{
        ranges=[['Kiềm chuyển hóa',
          40+0.6*(h-24),
          Math.min(55,40+0.75*(h-24))]];
      }
    }else{
      actual=h;
      unit='mmol/L';
      lowName='toan chuyển hóa';
      highName='kiềm chuyển hóa';
      const d=Math.abs(p-40)/10;
      ranges=mode==='RA'
        ?[['Cấp',24+d,24+2*d],['Mạn',24+3*d,24+4*d]]
        :[['Cấp',24-2*d,24-d],['Mạn',24-5*d,24-4*d]];
      if(v.course==='Cấp'||v.course==='Mạn'){
        ranges=ranges.filter(r=>r[0]===v.course);
      }
    }
    ranges=ranges.filter(([,lo,hi])=>
      Number.isFinite(lo)&&Number.isFinite(hi)&&lo>0&&hi>=lo
    );
    if(!ranges.length){
      add('4. Bù trừ – '+names[mode],'Ngoài phạm vi công thức.');
      continue;
    }
    const detail=ranges.map(([label,lo,hi])=>
      `${label}: ${fmt(lo)}–${fmt(hi)} ${unit}`
    ).join('; ');
    const matching=ranges.filter(([,lo,hi])=>actual>=lo&&actual<=hi);
    let interpretation;
    if(matching.length){
      interpretation='Trong khoảng dự kiến: '+matching.map(r=>r[0]).join(', ')+'. Không loại trừ phối hợp.';
    }else if(ranges.every(([,lo])=>actual<lo)){
      interpretation='Thấp hơn mọi khoảng dự kiến; gợi ý kèm '+lowName+'.';
    }else if(ranges.every(([,lo,hi])=>actual>hi)){
      interpretation='Cao hơn mọi khoảng dự kiến; gợi ý kèm '+highName+'.';
    }else{
      interpretation='Không khớp các khoảng cấp/mạn; cần thêm diễn biến lâm sàng.';
    }
    add('4. Bù trừ – '+names[mode],
      `${detail}; thực tế ${fmt(actual)} ${unit}. ${interpretation}`);
    if(modes.length===1) conclusions.push(interpretation);
  }
  if(!modes.length){
    add('4. Bù trừ','Chưa có rối loạn nguyên phát rõ để chọn công thức.');
  }
  // Bước 5 và 6. Anion gap và Delta ratio
  let ag;
  if(has('na','cl')){
    ag=v.na-v.cl-h;
    const corrected=has('albumin')
      ?ag+2.5*(4-v.albumin/10):null;
    add('5. Anion gap',
      `AG không kali ${fmt(ag)} mmol/L. `+
      (corrected===null
        ?'Thiếu albumin, chưa hiệu chỉnh.'
        :`AG hiệu chỉnh ${fmt(corrected)} mmol/L.`));
    if(has('agRef','agUpper')&&v.agRef>v.agUpper){
      return finish('inconsistent','AG trung tâm tham chiếu lớn hơn giới hạn trên; kiểm tra lại dữ liệu.');
    }
    if(has('agUpper')){
      const above=(corrected??ag)>v.agUpper;
      if(above){
        conclusions.push(corrected===null
          ?'AG chưa hiệu chỉnh cao hơn giới hạn labo.'
          :'AG hiệu chỉnh cao hơn giới hạn labo.');
        if(h<24){
          conclusions.push('Gợi ý thành phần toan chuyển hóa tăng AG; cần đối chiếu xét nghiệm và lâm sàng.');
        }
      }else{
        add('5. Đối chiếu AG','Không vượt giới hạn trên đã nhập; không loại trừ toan chuyển hóa.');
      }
      if(corrected!==null&&above&&has('agRef')&&h<24&&corrected>v.agRef){
        const ratio=(corrected-v.agRef)/(24-h);
        const hint=ratio<1
          ?'Gợi ý thêm thành phần toan chuyển hóa AG không tăng.'
          :ratio>2
            ?'Gợi ý thêm kiềm chuyển hóa hoặc HCO₃ nền cao.'
            :'Không gợi rõ thành phần chuyển hóa bổ sung.';
        add('6. Delta ratio',`${fmt(ratio)}. ${hint} Chỉ có giá trị hỗ trợ.`);
        conclusions.push('Delta ratio '+fmt(ratio)+': '+hint);
      }else{
        add('6. Delta ratio','Chưa đủ điều kiện tính: cần AG hiệu chỉnh tăng, AG trung tâm tham chiếu và HCO₃ < 24.');
      }
    }else{
      add('5. Đối chiếu AG','Thiếu giới hạn trên của labo; chưa phân loại AG tăng.');
      add('6. Delta ratio','Chưa đủ dữ liệu tham chiếu.');
    }
  }else{
    add('5. Anion gap','Thiếu Na hoặc Cl.');
    add('6. Delta ratio','Chưa đủ dữ liệu.');
  }
  // Bước 7. Đánh giá oxy hóa
  const oxygen=[];
  if(has('pao2','fio2')){
    oxygen.push('P/F '+fmt(v.pao2*100/v.fio2)+' mmHg');
  }
  if(has('spo2','fio2')&&v.spo2>=88&&v.spo2<=97){
    oxygen.push('S/F '+fmt(v.spo2*100/v.fio2));
  }
  if(v.imv==='Có'&&has('fio2','paw')){
    if(has('pao2')){
      oxygen.push('OI '+fmt(v.fio2*v.paw/v.pao2));
    }
    if(has('spo2')&&v.spo2>=88&&v.spo2<=97){
      oxygen.push('OSI '+fmt(v.fio2*v.paw/v.spo2));
    }
  }
  add('7. Oxy hóa',oxygen.length
    ?oxygen.join('; ')+'. Không tự phân độ PARDS.'
    :'Chưa đủ dữ liệu hoặc ngoài phạm vi tính chỉ số.');
  conclusions.push(oxygen.length
    ?'Chỉ số oxy hóa: '+oxygen.join('; ')+'.'
    :'Chưa đủ dữ liệu đánh giá oxy hóa bằng các chỉ số.');
  // Bước 8. Thông số bổ sung
  const extra=[
    ['lactate','Lactate'],['be','BE'],['k','Kali']
  ].filter(([id])=>has(id)).map(([id,label])=>
    `${label}: ${fmt(v[id])} mmol/L`
  );
  add('8. Thông số bổ sung',extra.length
    ?extra.join('; ')+'. Đối chiếu tham chiếu theo tuổi và labo.'
    :'Chưa nhập lactate, BE hoặc kali.');
  return finish('ok',conclusions.join(' '));
}

function bgReportText(report){
  const inputs=BG_FIELDS
    .filter(f=>report.values[f.id]!==undefined)
    .map(f=>`${f.label}: ${report.values[f.id]} ${f.unit}`.trim());
  return [
    ...inputs,'',
    ...report.steps.map(s=>s.title+'\n'+s.text),
    '9. Kết luận tổng hợp',
    report.conclusion,
    'Chưa kiểm định lâm sàng; không thay thế đánh giá lâm sàng.'
  ].join('\n');
}
