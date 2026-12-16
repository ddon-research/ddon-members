// JavaScript Document
var SRC_PATH = '/ddon-members/common/js/init.js', //ルートパス抽出用JSパス
		PackageLoader, // (/info/special/js/PackageLoader.1.2.1.min.js)
		setCookie = setCookie || function(){}, // (/common/js/common.js)
		isSP, //(スマホ環境,ネットフロント環境)の場合true (/common/js/init.js)
		GlobalParts;
/**
 * ■UAフィルター (/common/js/init.js)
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
**/

GlobalParts = (function () {
	'use strict';
	var _instancable = false,
			_singleton,
			rootPath,
			initCallback;
	
	function GlobalParts() {
		if (!_instancable) {
			throw '静的メンバーを参照してください。';
		}
		_instancable = false;
	}
	
	GlobalParts.init = function(liv, callback){
		if (_singleton) {
			return;
		}
		GlobalParts.updateRootPath();
		initCallback = callback;
		_instancable = true;
		_singleton = new GlobalParts();
		_singleton.init(liv);
	};
	
	//ローカル閲覧時のルートパス解決
	GlobalParts.updateRootPath = function(){
		var _trg = document.getElementsByTagName('script');
		for (var i = 0; i < _trg.length; i++) {
			if (String(_trg[i].src).indexOf(SRC_PATH) !== -1){
				rootPath = _trg[i].src.split(SRC_PATH)[0];
				break;
			}
		}
	};
	
	GlobalParts.setGlobalActive = function(cls){
		GlobalParts.me.setGlobalActive(cls);
	};
	
	GlobalParts.setPankuzu =  function(arr){
		GlobalParts.me.setPankuzu(arr);
	};
	
	Object.defineProperties(GlobalParts, {
		me: {
			get: function () {return _singleton;}
		},
		rootPath: {
			get: function () {return rootPath;}
		}
	});
	
	GlobalParts.prototype = {
		init: function(liv){
			PackageLoader.loadCss('/ddon-members/info/special/css/special.css?v=' + liv);
			$(function(){
				this.loadHeaderContent();
				//フッター読み込み
				$.ajax({
					type: 'GET',
					url: rootPath + '/component/base/footerContents.html',
					dataType: 'html',
					async: false,
					success: function(html){
						var footContents = String(html).split('<!--###loadContents###-->');
						$('#footerContents').html(footContents[1]);
						$('#footerContents img[src^="/"]').each(function(){
							$(this).attr('src', rootPath + $(this).attr('src'));
						});
					}
				});
			}.bind(this));
		},

		//グローバルメニュー読み込み
		loadHeaderContent: function(){
			$.ajax({
				type: 'GET',
				url: rootPath + '/component/base/headerContents.html',
				dataType: 'html',
				async: false,
				success: function(html){
					var headContents = String(html).split('<!--###loadContents###-->');
					$('#headerContents').html(headContents[1]);
					$('#headerContents img[src^="/"]').each(function(){
						$(this).attr('src', rootPath + $(this).attr('src'));
					});
					this.setGlobalNavi();
					if (initCallback instanceof Function) {
						initCallback();
					}
				}.bind(this)
			});
		},

		//グローバルメニューの制御
		setGlobalNavi: function(){
			$('#globalnavi-members , #globalnavi-lestanianews , #globalnavi-manual , #globalnavi-shop , #globalnavi-mypage').hover(
				function(){
					var name = $(this)[0].id.replace('globalnavi-','');
					var target = $('.subnavi-' + name);
					target.find('.suvnavi_box').each(function(index, element) {$(element).hide();});
					$('#subnavi').find('.subnavi-body').each(function(index, element) {$(element).hide();});
					$('#subnavi').find('.subnavi_box').each(function(index, element) {$(element).hide();});
					if(name === 'mypage'){
						var d = $(this).find('.mypageBox-in');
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
			* スマホ用グローバルナビの作成
			*/
			if(isSP){
				var elm='';
				elm += '<div id="spGlobalnavi"><ul class="_parts_header_spGlobalnavi">';
				elm += '<li class="spG_members"><a href="/"><div class="spG_icon"></div><p>メンバーサイト</p></a></li>';
				elm += '<li class="spG_lestanianews"><a href="https://ddon-research.github.io/ddon-news/"><div class="spG_icon"></div><p>レスタニア<br/>ニュース</p></a></li>';
				elm += '<li class="spG_manual"><a href="/manual/"><div class="spG_icon"></div><p>マニュアル</p></a></li>';
				elm += '<li class="spG_shop"><a href="/shop/payment/stone/top"><div class="spG_icon"></div><p>ショップ</p></a></li>';
				elm += '<li class="spG_my"><a href="/my/ss/public"><div class="spG_icon"></div><p>マイページ</p></a></li>';
				elm += '</ul></div>';
				$('body').append(elm);
			}
			/**/
		},

		setGlobalActive: function(cls){
			$('#globalnavi-'+ cls + ' a').addClass('active');
			$('.spG_'+ cls).addClass('active');
		},

		setPankuzu: function(arr){
			var lis = [];
			for(var i = 0, len = arr.length; i < len; i++){
				lis.push((arr[i][0]!=='')? '<a href="'+ arr[i][0] +'">' + arr[i][1] + '</a>' : arr[i][1]);
			}
			$('#pankuzu').html('<ul><li class="fast">' + lis.join('</li><li>') + '</li></ul>');
		}
	};

	return GlobalParts;
}());

