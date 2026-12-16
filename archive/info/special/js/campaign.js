/*
 * javascript Document  campaign.js
 */

/**
 *
 * ■環境
 * isLocal,isDebug,isStage...........................ローカル環境,debug環境,stage環境の場合true
 *
 * ■UA
 * isIE7,isIE8.......................................IE7,8の場合true
 * isiOS,isDroid.....................................iOS,Androidの場合true
 * isLAUNCHER,isINGAME,..............................ランチャー環境,インゲーム環境の場合true
 * isPS4Launcher,isPS3Launcher,isWinLauncher.........ランチャー環境(PS4,PS3,Win)の場合true
 * isPS4Game,isPS3Game,isWinGame.....................インゲーム環境(PS4,PS3,Win)の場合true
 * isPS4NF,isPS3NF,isWinNF...........................ネットフロント環境(PS4,PS3,Win)の場合true
 * isHD,isSD.........................................(HD環境,SD環境)の場合true
 * isSP,isNF.........................................(スマホ環境,ネットフロント環境)の場合true
 * isPS3Browser,isPS4Browser,isPSVBrowser............実機フルブラウザ環境(PS3,PS4,PSVITA)の場合true
 *
 * ■UAフィルター
 * .consoleHide......................................ネットフロント環境でのみdisplay:none;
 * .consoleOnly......................................ネットフロント環境でのみdisplay:block;
 * .pcOnly...........................................PC/SP環境でのみdisplay:block;
 * .pcHide...........................................PC/SP環境でのみdisplay:none;
 * .nfPs4Hide........................................ネットフロント環境かつPS4環境のみdisplay:none;
 * .nfPs3Hide........................................ネットフロント環境かつPS3環境のみdisplay:none;
 * .nfWinHide........................................ネットフロント環境かつPC環境のみdisplay:none;
 * .nfPs4Only........................................ネットフロント環境かつPS4環境のみdisplay:block;
 * .nfPs3Only........................................ネットフロント環境かつPS3環境のみdisplay:block;
 * .nfWinOnly........................................ネットフロント環境かつPC環境のみdisplay:block;
 * .spHide...........................................スマホ環境でのみdisplay:none;
 * .spOnly...........................................スマホ環境でのみdisplay:block;
 * .iosHide..........................................iOS環境でのみdisplay:none;
 * .iosOnly..........................................iOSでのみdisplay:block;
 * .droidHide........................................Android環境でのみdisplay:none;
 * .droidOnly........................................Androidでのみdisplay:block;
 *
**/

var style='';
if(isNF){style = '<link rel="stylesheet" href="../css/special_nf.css"/>';}
else{style = '<link rel="stylesheet" href="../css/special.css"/>';}
document.write(style);

/* ===================================================================================================
*
* NetFrontお知らせリンクの設定
*
=================================================================================================== */
addOnload(function(){
	if(isNF){
		var infoDisc;
		if(isWinNF){infoDisc='pc';}
		else if(isPS4NF){infoDisc='ps4';}
		else if(isPS3NF){infoDisc='ps3';}
		for (var i=0; i<document.getElementsByTagName("a").length; i++) {
			var target = document.getElementsByTagName("a")[i].href;
			target = target.replace('/info/detail/','/info/launcher/detail/'+infoDisc+'/');
			document.getElementsByTagName("a")[i].href = target;
		}
	}
});

/**
 *
 * グローバルパーツの読み込み
 *
 *
**/
$(document).ready(function(){
	if(!isNF){
		$('#wrap_campaign').attr('id','wrap');
		$('<div id="headerContents"><div class="headerContentsProv">Menu Area</div></div><div id="headerVisual"><img src="../../../common/img/banner/header/headerVisual_logo.png" width="230" alt="Dragon‘s Dogma Online（ドラゴンズドグマ オンライン）"></div>').insertBefore('#contents');
		if(!isLocal){

			$.ajax({
				type: 'GET',
				url: '/component/base/headerContents.html',
				dataType: 'html',
				async: false,
				success: function(html){
					var headContents = String(html).split('<!--###loadContents###-->');
					$('#headerContents').html(headContents[1]);
					setGlobalNavi();
					try{setPankuzu();}
					catch(error){}
				}
			});

			$.ajax({
				type: 'GET',
				url: '/component/base/footerContents.html',
				dataType: 'html',
				async: false,
				success: function(html){
					var footContents = String(html).split('<!--###loadContents###-->');
					$('#footerContents').html(footContents[1]);
				}
			});
		}
	}
	else if(isNF){
		$('#campaignClm').css('width','680px');
	}
});

/* ===================================================================================================
*
* グローバルメニューの制御
*
=================================================================================================== */
setGlobalNavi = function(){
	$('#globalnavi-members , #globalnavi-lestanianews , #globalnavi-manual , #globalnavi-shop , #globalnavi-mypage').hover(
		function(){
			var name = $(this)[0].id.replace('globalnavi-','');
			var target = $('.subnavi-' + name);
			target.find('.suvnavi_box').each(function(index, element) {$(element).hide();});
			$('#subnavi').find('.subnavi-body').each(function(index, element) {$(element).hide();});
			$('#subnavi').find('.subnavi_box').each(function(index, element) {$(element).hide();});

			if(name=="mypage"){
				var d = $(this).find(".mypageBox-in");
				if(!d.length){return false;}
			}
			$('#subnavi').show();
			target.show();
			try{
				target.find('.subnavi-body').show();
			}catch(e){}
			$('#subnavi_bg').show();
		},
		function(){}
	);

	$('.subnavi-body li').hover(
		function(){
			var to = $(this).position().top;
			var name = $(this)[0].id.replace('subnavi_li-','');
			$(this).parent().find('li').each(function(index, element) {
				var name = $(element)[0].id.replace('subnavi_li-','');
				$('#subnavi-'+name).hide();
				$('.subnavi_box').hide();
			});
			$('#subnavi-'+name).css({'top':to+'px'});
			$('#subnavi-'+name).show();
		},
		function(){}
	);

	$('#subnavi_li-PS3 , #subnavi_li-PS4 , #subnavi_li-Windows').click(function(){
		var cookie_value = $(this)[0].id.replace('subnavi_li-','');
		setCookie('DDONmanual',cookie_value);
		location.href = $(this).find('a')[0].href;
		return false;
	});

	$('#subnavi_bg').hover(
		function(){
			$('#subnavi').hide();
			$('.subnavi_box').hide();
			$('#subnavi_bg').hide();
		},
		function(){}
	);

	$('#header').hover(
		function(){$('#subnavi').hide();},
		function(){}
	);

	/*
	*
	* スマホ用グローバルナビの作成
	*
	*/
	if(isSP){
		elm='';
		elm += '<div id="spGlobalnavi"><ul class="_parts_header_spGlobalnavi">';
		elm += '<li class="spG_members"><a href="/"><div class="spG_icon"></div><p>メンバーサイト</p></a></li>';
		elm += '<li class="spG_lestanianews"><a href="/lestanianews/top"><div class="spG_icon"></div><p>レスタニア<br/>ニュース</p></a></li>';
		elm += '<li class="spG_manual"><a href="/manual/"><div class="spG_icon"></div><p>マニュアル</p></a></li>';
		elm += '<li class="spG_shop"><a href="/shop/payment/stone/top"><div class="spG_icon"></div><p>ショップ</p></a></li>';
		elm += '<li class="spG_my"><a href="/my/ss/public"><div class="spG_icon"></div><p>マイページ</p></a></li>';
		elm += '</ul></div>';
		$('body').append(elm);
	}
}

/* ===================================================================================================
*
* tool
*
=================================================================================================== */
tool = function(){
	this.init();
}
tool.prototype.init = function(){
}
tool.prototype.setGlobalActive = function(cls){
	$('#globalnavi-'+ cls + ' a').addClass('active');
	$('.spG_'+ cls).addClass('active');

}
tool.prototype.setPankuzu = function(arr){
	var elm='';
	elm += '<ul>';
	for(var i in arr){
		elm += (i == 0) ? '<li class="fast">':'<li>';
		elm += (arr[i][0]!='')? '<a href="'+ arr[i][0] +'">' + arr[i][1] + '</a>' : arr[i][1];
		elm += '</li>'
	}
	elm += '</ul>';
	$('#pankuzu').html(elm);
}
var tool = new tool();
