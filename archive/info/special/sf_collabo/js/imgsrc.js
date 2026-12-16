//PC版／スマホ／NetFront版切り替え画像 src設定
addOnload(function(){
	for (var i=0; i<document.getElementsByTagName("img").length; i++) {
		var targetImg = document.getElementsByTagName("img")[i];
		var dataSrc = targetImg.getAttribute("data-src");
		if (dataSrc) {
			var reg = /(.*)(?:\.([^.]+$))/;
			var name = dataSrc.match(reg)[1];
			var extension = dataSrc.match(reg)[2];
			if (isSP) {
				targetImg.src = name+"_s."+extension;
			} else if (isNF) {
				targetImg.src = name+"_nf."+extension;
			} else {
				targetImg.src = dataSrc;
			}
			targetImg.parentNode.style.display = "block";
		}
	}
}); 

