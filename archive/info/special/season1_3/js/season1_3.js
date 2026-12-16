/*
 * javascript Document  season1_3.js
 */

var css='';
if(isNF){css = '<link rel="stylesheet" href="css/style_nf.css"/>';}
else{css = '<link rel="stylesheet" href="css/style.css"/>';}
document.write(css);


addOnload(function(){
	setUAimage();
});

//PC版／スマホ／NetFront版切り替え画像 src設定
setUAimage = function(){
	var spFlag = isSP;
	var nfFlag = isNF;
	if(!isNF){if(window.innerWidth<640){spFlag=1;};}
	for (var i=0; i<document.getElementsByTagName("img").length; i++) {
		var targetImg = document.getElementsByTagName("img")[i];
		var dataSrc = targetImg.getAttribute("data-src");
		if (dataSrc) {
			var reg = /(.*)(?:\.([^.]+$))/;
			var name = dataSrc.match(reg)[1];
			var extension = dataSrc.match(reg)[2];
			if (spFlag) {
				targetImg.src = name+"_s.jpg";
			} else if (nfFlag) {
				targetImg.src = name+"_nf.jpg";
			} else {
				targetImg.src = dataSrc;
			}
			targetImg.parentNode.style.display = "block";
		}
	}
}


/* ================================================================================
 *
 * 上下ナビ表示用
 *
 *
 ================================================================================ */
showNavPC = function(str){
	if(!isNF){
		var elm='';
		elm += '<div class="nav-hd"></div>';
		elm += '<div class="nav-body">';
		
		elm += '<div class="navttl">Season1.31</div>';
		elm += '	<ul class="mb5">';
		elm += '		<li class="nav-quest"><a href="quest.html">未公開クエスト</a></li>';
		elm += '		<li class="nav-collabo"><a href="collabo.html">カプコンコラボ</a></li>';
		elm += '	</ul>';
		
		elm += '<div class="navttl">Season1.3</div>';
		elm += '	<ul class="mb5">';
		elm += '		<li class="nav-alchemist"><a href="alchemist.html">アルケミスト</a></li>';
		elm += '		<li class="nav-refine"><a href="refine.html">リファイン</a></li>';
		elm += '		<li class="nav-mission"><a href="mission.html">ミッション</a></li>';
		elm += '		<li class="nav-weapon"><a href="weapon.html">最強装備</a></li>';
		elm += '		<li class="nav-skill"><a href="skill.html">スキル・アビリティ</a></li>';
		elm += '		<li class="nav-field"><a href="field.html">ダンジョン</a></li>';
		elm += '		<li class="nav-monster"><a href="monster.html">モンスター</a></li>';
		elm += '	</ul>';
		elm += '</div>';
		elm += '<div class="nav-back"><a href="top.html">トップ</a></div>';
		elm += '<div class="nav-ft"></div>';
		elm += '<div class="btn_rookiesRing"><a href="/info/detail/1/664">祝福のルーキーズリング</a></div>';
		document.write(elm);
	}
}

showNav = function(int){
	var elm='';
	elm += '<div class="navBox navBox'+int+'">';
	elm += '<div class="btn_back"><a href="top.html"></a></div><div class="btn_nav"><a href="javascript:void(0);" id="btn_nav'+int+'"></a></div>';
	elm += '<div class="navBoxInr" id="nav'+int+'"><ul>';
	
	elm += '<li class="spnav-quest"><a href="quest.html"><img src="img/nav_icon_sp/nav_icon_quest.jpg" width="100%" alt="未公開クエスト"></a></li>';
	elm += '<li class="spnav-collabo"><a href="collabo.html"><img src="img/nav_icon_sp/nav_icon_collabo.jpg" width="100%" alt="カプコンコラボ"></a></li>';
	
	elm += '<li class="spnav-alchemist"><a href="alchemist.html"><img src="img/nav_icon_sp/nav_icon_alchemist.jpg" width="100%" alt="アルケミスト"></a></li>';
	elm += '<li class="spnav-refine"><a href="refine.html"><img src="img/nav_icon_sp/nav_icon_refine.jpg" width="100%" alt="リファイン"></a></li>';
	elm += '<li class="spnav-mission"><a href="mission.html"><img src="img/nav_icon_sp/nav_icon_mission.jpg" width="100%" alt="ミッション"></a></li>';
	elm += '<li class="spnav-weapon"><a href="weapon.html"><img src="img/nav_icon_sp/nav_icon_weapon.jpg" width="100%" alt="最強装備"></a></li>';
	elm += '<li class="spnav-skill"><a href="skill.html"><img src="img/nav_icon_sp/nav_icon_skill.jpg" width="100%" alt="スキル・アビリティ"></a></li>';
	elm += '<li class="spnav-field"><a href="field.html"><img src="img/nav_icon_sp/nav_icon_field.jpg" width="100%" alt="ダンジョン"></a></li>';
	elm += '<li class="spnav-monster"><a href="monster.html"><img src="img/nav_icon_sp/nav_icon_monster.jpg" width="100%" alt="モンスター"></a></li>';
	elm += '</ul></div></div>';
	document.write(elm);							
}
//イベント登録
function addEvt(trg,lis,func){
	"use strict";
	try{trg.addEventListener(lis,func,false);}
	catch(e){trg.attachEvent('on'+lis,func);}
}
//ページロード後に処理を追加
addEvt(window,'load',function(){
	//ページロード後の処理その１
});
//ページロード後に処理をさらに追加
addEvt(window,'load',function(){
	//ページロード後の処理その２
});
function toggleClass(element, className){
	if (!element || !className){return;}
	var classString = element.className, nameIndex = classString.indexOf(className);
	if (nameIndex == -1) {classString += ' ' + className;}
	else{classString = classString.substr(0, nameIndex) + classString.substr(nameIndex+className.length);}
	element.className = classString;
}
function navClick() {
	"use strict";
	var navBox = document.getElementById('nav1');
	toggleClass(navBox, 'show');
};
showNavi_NF = function(){
	if(isNF){
		var navBtn = document.getElementById('btn_nav1');
		addEvt(navBtn,'click',navClick);
	}
}

$(document).ready(function(){
	
	var txt='【2016年4月20日(水) シーズン1 ファイナルアップデート実施予定】秘められた探求（クエスト）を、竜の大地（レスタニア）で。 ',
	hashTag ='#DDON #PS3 #PS4';
	
	var lopt={};
	lopt.title=txt;
	lopt.url=location.href;
	$('a#js-tw').twlink({msg:txt + ' ' + lopt.url + ' ' + hashTag});
	$('a#js-fb').fblink({url:lopt.url});
	$('a#js-ln').lnlink(lopt);
	
	$('.ov').hover(function(){
		$(this).attr('src', $(this).attr('src').replace('_off', '_on'));
	}, function(){
		if (!$(this).hasClass('currentPage')) {
			$(this).attr('src', $(this).attr('src').replace('_on', '_off'));
		}
	});
	
	$('a[href^=#]').click(function(){
		var speed = 500;
		var href= $(this).attr("href");
		var target = $(href == "#" || href == "" ? 'html' : href);
		var position = target.offset().top;
		$("html, body").animate({scrollTop:position}, speed, "swing");
		return false;
	});
	
	var url = window.location.href;
	// 拡張子無しで
	var filename = url.match(".+/(.+?)\.[a-z]+([\?#;].*)?$")[1];
	if(filename!='top'){
		var m = new fMenu($('#fMenu'));		
		$('#btn_nav1').click(function(){
			if(!$(this).hasClass('ac')){
				$(this).addClass('ac');
				$('#nav1').fadeIn();
			}
			else{
				$(this).removeClass('ac');
				$('#nav1').fadeOut();
			}
		});
	}
	
	$(".btn_beginner a").addClass('on');
	$(".btn_beginner a").bind('webkitAnimationEnd', function(){
		var target = $(this);
		target.removeClass('on');
		setTimeout(function(){target.addClass('on');},3000);
    });
	
	/*
	*
	* pageTopボタンの挿入
	*
	*/
	if(!isNF || !isSP){
		$('body').append('<div id="pageTopBtn"><div class="_parts_ui_pageTop"><a href="#">ページTOP</a></div></div>');
		$('#pageTopBtn').click(function(){
			$('html, body').animate({scrollTop:0},'slow');
			return false;
		});
		$(window).scroll(function(){
			var n = $(this).scrollTop();
			if(n > 150){$('#pageTopBtn').css('right','10px');}
			else {$('#pageTopBtn').css('right','-120px');}
		});
		
		$.ajax({
			type:"get",
			url:"/api/info/toplist/2",
			success: function(date) {
				$('#footerContents').prepend('<div id="campaginNews"><div class="campaginNews_inr"><div class="title_campaginNews">イベント・キャンペーン</div></div><div class="_parts_border"></div>'+date+'</div>');
				$('#footerContents a').click(function(){
					var url = $(this)[0].href.replace('https://members.dd-on.jp/','');
					trackEvent('season1_3','クリック','ページ下部キャンペーンリンク(' + url + ')');
				});
			}
		});
	}
	
	$('#mv .btn_beginner a').click(function(){trackEvent('season1_3','クリック','トップページ(初めての方はこちら)');});
	$('#mv .btn_rookiesRing a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(祝福のルーキーズリング)');});
	$('#alchemist a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(アルケミスト)');});
	$('#refine a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(リファイン)');});
	$('#mission a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(ミッション)');});
	$('#skill a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(スキル・アビリティ)');});
	$('#weapon a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(最強装備)');});
	$('#field a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(ダンジョン)');});
	$('#monster a').click(function(){trackEvent('season1_3','ナビゲーション','トップページ(モンスター)');});
	
	$('#bannerMHcollabo').click(function(){trackEvent('season1_3','カプコンコラボ','MHコラボ誘導バナー');});
	$('#bannerSFcollabo').click(function(){trackEvent('season1_3','カプコンコラボ','SFコラボ誘導バナー');});
	
	if(filename!='top'){
		$('.nav-alchemist a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(アルケミスト)');});
		$('.nav-refine a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(リファイン)');});
		$('.nav-mission a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(ミッション)');});
		$('.nav-skill a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(スキル・アビリティ)');});
		$('.nav-weapon a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(最強装備)');});
		$('.nav-field a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(ダンジョン)');});
		$('.nav-monster a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(新モンスター)');});
		$('.nav-back a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(トップ)');});
		$('.btn_rookiesRing a').click(function(){trackEvent('season1_3','ナビゲーション','PCナビゲーション(祝福のルーキーズリング)');});
		
		$('#btn_nav1').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(メニューopen)');});
		$('.navBox1 .btn_back a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(トップ)');});	
		$('.navBox1 .spnav-alchemist a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(アルケミスト)');});
		$('.navBox1 .spnav-refine a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(リファイン)');});
		$('.navBox1 .spnav-mission a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(ミッション)');});
		$('.navBox1 .spnav-skill a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(スキル・アビリティ)');});
		$('.navBox1 .spnav-weapon a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(最強装備)');});
		$('.navBox1 .spnav-field a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(ダンジョン)');});
		$('.navBox1 .spnav-monster a').click(function(){trackEvent('season1_3','ナビゲーション','SP上部ナビゲーション(モンスター)');});
		
		$('.navBox2 .spnav-alchemist a').click(function(){trackEvent('season1_3','ナビゲーション','SP下部ナビゲーション(アルケミスト)');});
		$('.navBox2 .spnav-refine a').click(function(){trackEvent('season1_3','ナビゲーション','SP下部ナビゲーション(リファイン)');});
		$('.navBox2 .spnav-mission a').click(function(){trackEvent('season1_3','ナビゲーション','SP下部ナビゲーション(ミッション)');});
		$('.navBox2 .spnav-skill a').click(function(){trackEvent('season1_3','ナビゲーション','SP下部ナビゲーション(スキル・アビリティ)');});
		$('.navBox2 .spnav-weapon a').click(function(){trackEvent('season1_3','ナビゲーション','SP下部ナビゲーション(最強装備)');});
		$('.navBox2 .spnav-field a').click(function(){trackEvent('season1_3','ナビゲーション','SP下部ナビゲーション(ダンジョン)');});
		$('.navBox2 .spnav-monster a').click(function(){trackEvent('season1_3','ナビゲーション','SP下部ナビゲーション(モンスター)');});
		
		$('.sub_mv_inr .back a').click(function(){trackEvent('season1_3','ナビゲーション','PCヘッダー(トップ)');});
		$('.sub_mv_inr .btn_beginner a').click(function(){trackEvent('season1_3','ナビゲーション','PCヘッダー(初めての方はこちら)');});
		
	}
	
});





/* ================================================================================
 *
 * 追従メニュー
 *
 *
 ================================================================================ */

var fMenu = (function(target){
	"use strict";
	var fMenu = function(target){
		this.stage    = target;
		this.topBoder = 269;
		this.navH     = 970;
		this.myWindow = $(window);
		this.footer   = $('#footerContents');
		this.init();
	}
	var cls = fMenu.prototype;
	/**
	 * init
	 * @
	 */
	cls.init = function(){
		var scope = this;
		$(window).scroll(function(){scope.check($(this).scrollTop());});
	}
	/**
	 * check
	 * @int 現在のスクロール位置
	 */
	cls.check = function(int){
		var stage,topBoder,bottomBoder,h,hs,navH,flag;
		h           = this.myWindow.height();
		navH        = this.navH;
		stage       = this.stage;
		flag        = (h < navH)? 1 : 0;
		hs          = (flag)? navH - h : 0;
		bottomBoder = this.footer.offset().top - navH - 95 + hs;
		if(stage.css('position')!='fixed'){hs=0;}
		topBoder    = this.topBoder + hs;
		if(int < topBoder + 0){stage.css({'position':'absolute','top':'10px','bottom':'inherit'});}
		else if( topBoder < int && int < bottomBoder){
			if(!flag){stage.css({'position':'fixed','left':'auto','top':'10px','bottom':'inherit'});}
			else{if(topBoder + (navH - h) < int){stage.css({'position':'fixed','left':'auto','top':'inherit','bottom':'170px'});}}
		}
		else if(bottomBoder < int){stage.css({'position':'absolute','top':'inherit','bottom':'250px'});}
	}
	return fMenu;
})();


















