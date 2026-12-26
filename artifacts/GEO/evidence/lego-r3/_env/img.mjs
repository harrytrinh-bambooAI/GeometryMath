export function jpeg(marker,size){ const seg=(m,b)=>Buffer.concat([Buffer.from([0xff,m,(b.length+2)>>8,(b.length+2)&0xff]),b]);
  const head=Buffer.concat([Buffer.from([0xff,0xd8]),seg(0xe0,Buffer.from('JFIF\0','latin1')),seg(0xe1,Buffer.from('Exif\0\0GPSLatitude=21.0285','latin1')),seg(0xfe,Buffer.from('GEO-S2E3:'+marker,'latin1')),Buffer.from([0xff,0xda,0,2])]);
  const tail=Buffer.from([0xff,0xd9]); const pad=Math.max(0,(size??head.length+64)-head.length-tail.length); return Buffer.concat([head,Buffer.alloc(pad,0x11),tail]); }
export function photo(marker,size){ const sof=Buffer.from([0xff,0xc0,0,0x0b,8,0,8,0,8,1,1,0x11,0]); const b=jpeg(marker,size===undefined?undefined:size-sof.length); return Buffer.concat([b.subarray(0,2),sof,b.subarray(2)]); }
