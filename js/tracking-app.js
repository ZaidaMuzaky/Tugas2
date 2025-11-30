/* tracking-app.js */
new Vue({
  el: '#trackingApp',
  data: function() {
    const shared = window.dataBA || {};
    const tracking = Object.assign({}, shared.tracking || {});
    return {
      pengirimanList: shared.pengirimanList || [],
      paket: shared.paket || [],
      trackingRecords: tracking,
      form: { nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: '', total: 0 },
      selectedPaket: null,
      showAddModal: false
    };
  },
  computed: {
    trackingRecordsSorted() {
      const entries = Object.entries(this.trackingRecords).sort((a,b)=> b[0].localeCompare(a[0]));
      const obj = {};
      entries.forEach(([k,v])=> obj[k]=v);
      return obj;
    }
  },
  methods: {
    onPaketChange() {
      this.selectedPaket = this.paket.find(p=>p.kode === this.form.paket) || null;
      this.form.total = this.selectedPaket ? this.selectedPaket.harga : 0;
    },
    generateDONumber() {
      const year = new Date().getFullYear();
      const keys = Object.keys(this.trackingRecords).filter(k=>k.startsWith('DO'+year));
      let maxSeq = 0;
      keys.forEach(k=>{
        const m = k.match(/DO\d{4}-(\d+)/);
        if (m) maxSeq = Math.max(maxSeq, parseInt(m[1],10));
      });
      const seq = (maxSeq + 1).toString().padStart(3,'0');
      return `DO${year}-${seq}`;
    },
    closeAddModal() {
      this.showAddModal = false;
      this.resetForm();
    },
    addDO() {
      if (!this.form.nim || !this.form.nama || !this.form.ekspedisi || !this.form.paket) {
        alert('Lengkapi semua field form DO.');
        return;
      }
      if (!/^\d{9,12}$/.test(this.form.nim)) {
        alert('NIM harus berupa angka dengan panjang 9-12 digit.');
        return;
      }
      if (!this.form.tanggalKirim) {
        alert('Tanggal kirim harus diisi.');
        return;
      }
      
      const doNo = this.generateDONumber();
      const newRec = {
        nim: this.form.nim,
        nama: this.form.nama,
        status: 'Dalam Perjalanan',
        ekspedisi: this.form.ekspedisi,
        tanggalKirim: this.form.tanggalKirim,
        paket: this.form.paket,
        total: this.form.total || 0,
        perjalanan: [ { waktu: new Date().toISOString().replace('T',' ').slice(0,19), keterangan: 'DO dibuat' } ]
      };
      Vue.set(this.trackingRecords, doNo, newRec);
      this.closeAddModal();
    },
    resetForm() {
      this.form = { nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: '', total: 0 };
      this.selectedPaket = null;
    },
    statusClass(t) {
      if (t.status === 'Dalam Perjalanan') return 'bg-orange-500';
      if (t.status === 'Selesai') return 'bg-green-500';
      return 'bg-gray-500';
    }
  },
  watch: {
    'form.paket'(nv) {
      // watcher: update selected paket and total
      this.onPaketChange();
    },
    trackingRecords: {
      handler(nv) {
        console.log('trackingRecords changed, total DO:', Object.keys(nv).length);
      },
      deep: true
    }
  }
});
