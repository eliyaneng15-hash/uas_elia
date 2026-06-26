$(document).ready(function() {
    // DEKLARASI AWAL & PREVIEW DEFAULT (MURNI CLIENT-SIDE)

    // Buat penampung/placeholder kotak abu-abu kosong sebelum mahasiswa upload foto asli.
    const gambarKosong = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='105' height='140' viewBox='0 0 105 140'><rect width='100%' height='100%' fill='%23f0f0f0'/></svg>";
    
    // Set awal bingkai foto ke kotak abu-abu saat halaman pertama kali dimuat
    $("#previewFoto").attr("src", gambarKosong);

    
    // ATURAN VALIDASI INPUTAN (JQUERY VALIDATE)
    $("#formPendaftaran").validate({
        ignore: [], 
        rules: {
            nim: { required: true, digits: true, minlength: 8 },
            nama: { required: true, minlength: 5 },
            email: { required: true, email: true },
            nohp: { required: true, digits: true, minlength: 10 },
            jk: { required: true },
            prodi: { required: true },
            alamat: { required: true, minlength: 10 },
            
           
            // Foto hanya wajib jika data penampung foto sementara (#foto_lama) kosong.
            foto: { 
                required: function() {
                    return $("#foto_lama").val() === "";
                }, 
                extension: "jpg|jpeg|png" 
            }
        },
        messages: {
            nim: { required: "NIM tidak boleh kosong.", digits: "Harus berupa angka.", minlength: "Minimal 8 digit." },
            nama: { required: "Nama tidak boleh kosong.", minlength: "Minimal 5 karakter." },
            email: { required: "Email tidak boleh kosong.", email: "Harus sesuai format email." },
            nohp: { required: "Nomor HP wajib diisi.", digits: "Hanya boleh angka.", minlength: "Minimal 10 digit." },
            jk: { required: "Jenis kelamin wajib dipilih." },
            prodi: { required: "Program studi wajib dipilih." },
            alamat: { required: "Alamat wajib diisi.", minlength: "Minimal 10 karakter." },
            foto: { required: "Pas foto wajib diunggah.", extension: "Hanya menerima format JPG, JPEG, atau PNG." }
        },

        // Mengatur posisi munculnya pesan error teks di HTML
        errorPlacement: function(error, element) {
            if (element.attr("name") === "jk") {
                error.appendTo("#error-jk");
            } else if (element.attr("name") === "foto") {
                error.appendTo("#error-foto"); 
            } else {
                error.hide().insertAfter(element).slideDown("fast"); 
            }
        },
        
        // Menghilangkan pesan error dengan efek meluncur naik jika inputan sudah valid
        success: function(label, element) {
            if ($(element).attr("name") !== "jk" && $(element).attr("name") !== "foto") {
                label.slideUp("fast", function() { label.remove(); }); 
            } else {
                label.remove();
            }
        },

       
        // SUBMIT HANDLER (VERSI FINAL - TANPA PHP / NO-AJAX)
        submitHandler: function(form) {
            // Validasi darurat lapis kedua: memastikan foto sudah terisi di preview
            const fotoSekarang = $("#previewFoto").attr("src");
            if (fotoSekarang === gambarKosong) {
                $("#error-foto").html("");
                $("<label class='error'>Pas foto wajib diunggah.</label>").appendTo("#error-foto").hide().slideDown("fast");
                return false; 
            }
            
           
            // Karena kita tidak mengirim data ke server/PHP Pak/Bu. Kita langsung melakukan pemindahan data secara lokal di browser menggunakan manipulasi DOM demi efisiensi resource.

            // 🌟 PROSES MANIPULASI DOM: Mengambil nilai input (.val) dan menyuntikkannya ke Card Summary (.text)
            $("#resNim").text($("#nim").val());
            $("#resNama").text($("#nama").val());
            $("#resEmail").text($("#email").val());
            $("#resNoHp").text($("#nohp").val());
            $("#resJk").text($("input[name='jk']:checked").val());
            $("#resProdi").text($("#prodi").val());
            $("#resAlamat").text($("#alamat").val());
            
            // Memindahkan hasil string base64 gambar yang ada di form ke bingkai foto Card Summary
            $("#cardPreviewFoto").attr("src", fotoSekarang);

            // Simpan jejak foto saat ini ke input hidden sebagai penanda bahwa sudah ada foto terunggah (untuk mode edit)
            $("#foto_lama").val(fotoSekarang);

            // Animasi transisi menyembunyikan form, membuka card summary
            $("#boxForm").fadeOut("slow", function() {
                $("#boxCard").fadeIn("slow");
            });

            return false; // Mengunci browser agar tidak melakukan reload halaman
        }
    });

    
    // TOMBOL EDIT DATA DIKLIK
    $("#btnEdit").on("click", function() {
        $("#boxCard").fadeOut("slow", function() {
            $("#boxForm").fadeIn("slow");
        });
    });

   
    // LOGIKA TOMBOL RESET (SAPU BERSIH TOTAL)
    $("#btnReset").on("click", function() {
        var validator = $("#formPendaftaran").validate();
        validator.resetForm();
        
        // Bersihkan seluruh class valid/error css dan teks pesan di bawah inputan
        $("#formPendaftaran").find(".valid, .error").removeClass("valid error");
        $("label.error").remove();
        $("#error-jk").html("");
        $("#error-foto").html("");
        
        // Reset element form bawaan HTML
        $("#formPendaftaran")[0].reset(); 
        
        // Kembalikan tampilan preview ke setelan awal kotak abu-abu
        $("#previewFoto").attr("src", gambarKosong);
        $("#namaFileSelected").text("Tidak ada file dipilih");
        $("#foto_lama").val(""); // Hapus memori foto lama
    });

    
    // UPLOAD, PREVIEW, & VALIDASI FOTO LOKAL (FILEREADER)
    $("#foto").on("change", function() {
        const file = this.files[0];
        
        if (file) {
            $("#error-foto").html("");
            const detailBerkas = file.name + " (" + file.type + ")";
            $("#namaFileSelected").text(detailBerkas);

            // A. Validasi Ukuran File Lokal (Maksimal 2 MB)
            if (file.size > 2 * 1024 * 1024) {
                alert("Ukuran file melebihi 2 MB!");
                $(this).val(""); 
                const fallbackImg = $("#foto_lama").val() !== "" ? $("#foto_lama").val() : gambarKosong;
                $("#previewFoto").attr("src", fallbackImg);
                if($("#foto_lama").val() === "") {
                    $("#namaFileSelected").text("Tidak ada file dipilih");
                }
                return false;
            }

            // B. Validasi Ekstensi File Lokal
            const ext = file.name.split('.').pop().toLowerCase();
            if ($.inArray(ext, ['jpg', 'jpeg', 'png']) == -1) {
                alert("Format file salah! Harus JPG, JPEG, atau PNG.");
                $(this).val("");
                const fallbackImg = $("#foto_lama").val() !== "" ? $("#foto_lama").val() : gambarKosong;
                $("#previewFoto").attr("src", fallbackImg);
                if($("#foto_lama").val() === "") {
                    $("#namaFileSelected").text("Tidak ada file dipilih");
                }
                return false;
            }

          
            // FileReader membaca file gambar dari komputer user, lalu mengubahnya menjadi rentetan kode string panjang (Base64 Data URL) agar bisa langsung ditampilkan di HTML tanpa disimpan di folder images server.
            const reader = new FileReader();
            reader.onload = function(e) {
                $("#previewFoto").attr("src", e.target.result);
                $("#foto").valid(); // Paksa JQuery Validate memeriksa ulang status kevalidan foto
            };
            reader.readAsDataURL(file);
        } else {
            // Jika user membatalkan pilihan file, kembalikan ke foto_lama atau kotak kosong
            const fallbackImg = $("#foto_lama").val() !== "" ? $("#foto_lama").val() : gambarKosong;
            $("#previewFoto").attr("src", fallbackImg);
            if($("#foto_lama").val() === "") {
                $("#namaFileSelected").text("Tidak ada file dipilih");
            }
        }
    });
});