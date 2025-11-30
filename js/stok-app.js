/* stok-app.js
   Uses the dummy data from dataBahanAjar.js (global `app`) and creates a local Vue instance
*/
new Vue({
  el: '#stokApp',
  data: function() {
    const shared = window.dataBA || {};
    return {
      upbjjList: shared.upbjjList || [],
      kategoriList: shared.kategoriList || [],
      stokOriginal: (shared.stok || []).map(s => Object.assign({}, s)),
      filters: {
        upbjj: '',
        kategori: '',
        showBelowSafety: false,
        showZero: false
      },
      sortBy: 'judul',
      newItem: { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: '' },
      editing: null,
      showAddModal: false
    };
  },
  computed: {
    filteredKategoriOptions() {
      if (!this.filters.upbjj) return this.kategoriList;
      const set = new Set(this.stokOriginal.filter(s => s.upbjj === this.filters.upbjj).map(s => s.kategori));
      return Array.from(set).length ? Array.from(set) : this.kategoriList;
    },
    filteredStok() {
      // computed property caches until dependencies change
      let list = this.stokOriginal.slice();
      if (this.filters.upbjj) {
        list = list.filter(s => s.upbjj === this.filters.upbjj);
      }
      if (this.filters.kategori) {
        list = list.filter(s => s.kategori === this.filters.kategori);
      }
      if (this.filters.showZero) {
        list = list.filter(s => s.qty === 0);
      } else if (this.filters.showBelowSafety) {
        list = list.filter(s => s.qty < s.safety);
      }

      // sort
      if (this.sortBy === 'judul') list.sort((a,b)=> a.judul.localeCompare(b.judul));
      if (this.sortBy === 'qty') list.sort((a,b)=> a.qty - b.qty);
      if (this.sortBy === 'harga') list.sort((a,b)=> a.harga - b.harga);

      return list;
    }
  },
  methods: {
    resetFilters() {
      this.filters.upbjj = '';
      this.filters.kategori = '';
      this.filters.showBelowSafety = false;
      this.filters.showZero = false;
    },
    openAddModal() {
      this.showAddModal = true;
    },
    closeAddModal() {
      this.showAddModal = false;
      this.newItem = { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: '' };
    },
    addNew() {
      const ni = this.newItem;
      if (!ni.kode || !ni.judul || !ni.kategori || !ni.upbjj) {
        alert('Lengkapi semua field yang diperlukan.');
        return;
      }
      if (this.stokOriginal.find(s => s.kode === ni.kode)) {
        alert('Kode bahan ajar sudah ada!');
        return;
      }
      if (ni.qty < 0 || ni.safety < 0) {
        alert('Qty dan Safety tidak boleh negatif.');
        return;
      }
      this.stokOriginal.push(Object.assign({}, ni));
      this.closeAddModal();
    },
    startEdit(row) {
      this.editing = Object.assign({}, row);
    },
    saveEdit() {
      const idx = this.stokOriginal.findIndex(s => s.kode === this.editing.kode);
      if (idx !== -1) {
        // Validate before saving
        if (this.editing.qty < 0 || this.editing.safety < 0) {
          alert('⚠️ Qty dan Safety tidak boleh negatif.');
          return;
        }
        // replace
        Vue.set(this.stokOriginal, idx, Object.assign({}, this.editing));
        alert('✅ Perubahan berhasil disimpan!');
      }
      this.editing = null;
    },
    cancelEdit() { this.editing = null; }
  },
  watch: {
    'filters.upbjj'(nv, ov) {
      // watcher #1: when upbjj changes, clear kategori and log
      this.filters.kategori = '';
      console.log('Filter UT-daerah berubah', nv);
    },
    'filters.showZero'(nv) {
      // watcher #2: when showZero toggled, uncheck showBelowSafety to keep filters exclusive
      if (nv) this.filters.showBelowSafety = false;
    }
  }
});
