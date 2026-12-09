const http = require('node:http');
const B = 'http://207.148.66.81';
http.get(B + '/en/products/unitree-g1-humanoid-robot-basic/', (r) => {
  let b = '';
  r.on('data', (d) => (b += d));
  r.on('end', () => {
    console.log('status:', r.statusCode, 'bytes:', b.length);
    console.log('css href:', (b.match(/href="(\/_next\/static\/css[^"]*)/) || [])[1]);
    console.log('js src :', (b.match(/src="(\/_next\/static\/chunks[^"]*)/) || [])[1]);
    // fetch the css to see if nginx serves it
    const cssHref = (b.match(/href="(\/_next\/static\/css[^"]*)/) || [])[1];
    if (cssHref) {
      http.get(B + cssHref, (r2) => {
        let c = '';
        r2.on('data', (d) => (c += d));
        r2.on('end', () => {
          console.log('css status:', r2.statusCode, 'bytes:', c.length, 'type:', r2.headers['content-type']);
          console.log('css head:', c.slice(0, 90).replace(/\n/g, ' '));
        });
      });
    }
  });
});
