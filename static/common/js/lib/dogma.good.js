/*
*
* JavaScript Document js/good.js
*
*/

/* ===================================================================================================
*
* isGood
*
=================================================================================================== */
$.fn.isGood = function(callback){
	var _this     = $(this).parent().parent();
	var _id       = $(this).attr("id");
	var _status   = _this.hasClass('on') ? 1 : 0;
	var _goodNum  = Number(_this.find('.number').html());
	var _good = new good(_id , _status , _goodNum , $(this));
	_good.resolveCallback = function(id , status , num){
		_this.addClass('on');
	}
	_good.rejectCallback = function(id , status , num){
		_this.removeClass('on');
	}
}


/**
 *
 *  GOODクラス
 *
 *
**/
good = function(id , status , num , target){
	this.status = status;
	this.id     = id;
	this.num    = num;
	this.target = target;
	this.flg    = true;
	this.init();
}
good.prototype.init = function(){
	var _this = this;
	this.target.click(function(){
		if(_this.status){_this.reject(_this.status , _this.id , _this.num);}
		else{_this.resolve(_this.status , _this.id , _this.num);}
	});
	
}

/**
 *
 *  GOOD登録
 *
 *
**/
good.prototype.resolve = function(id , status , num){
	var _this = this;
	//alert('Good!!が押されました。resolve開始( status=' + _this.status + ' id=' + _this.id + ' num=' + _this.num + ')' );
	if(_this.flg){
		
		_this.flg = false;//非同期処理完了時にtrueに戻す false時はクリックしても処理を行わない。
		_this.resolveCallback(id , status , num);
		
		var _ss_manage_id = _this.id.split('_')[1];
		
		$.ajax( {
			type: "post",
			url : "/ss/detail/",
			data: {
				'ss_manage_id': _ss_manage_id,
			},
			cache : false,
			success: function(msg){
				_this.flg = true;
				_this.status = 1;
				$('#' +_this.id +'_goodcount').text(msg);
			},
			error: function(){
				
				/*****エラー時処理******/
				_this.flg = true;
				
				/**
				_this.rejectCallback(id , status , num);　//見た目を戻す
				
				_this.status = 1;
				_this.set(++_this.num);
				/**/
				
			}
		} );
		
	}
}

/**
 *
 *  GOOD解除
 *
 *
**/
good.prototype.reject = function(id , status , num){
	var _this = this;
	//alert('Good!!が押されました。reject開始( status=' + _this.status + ' id=' + _this.id + ' num=' + _this.num + ')' );	
	if(_this.flg){
	
		_this.flg = false;//非同期処理完了時にtrueに戻す false時はクリックしても処理を行わない。
		_this.rejectCallback(id , status , num);
		
		var _ss_manage_id = _this.id.split('_')[1];
		
		$.ajax( {
			type: "post",
			url : "/ss/detail/",
			data: {
				'ss_manage_id': _ss_manage_id,
			},
			cache : false,
			success: function(msg){
				_this.flg = true;
				_this.status = 0;
				$('#' +_this.id +'_goodcount').text(msg);
			},
			error: function(){
				_this.flg = true;
				/**
				_this.rejectCallback(id , status , num);　//見た目を戻す
				_this.status = 0;
				_this.set(++_this.num);
				/**/
			}
		} );
	}
}

/**
 *
 *  数字のセット
 *
 *
**/
good.prototype.set = function(n){
	this.target.parent().parent().find('.number').html(n);
}

/**
 *
 *  GOOD登録コールバック
 *
 *
**/
good.prototype.resolveCallback = function(id , status , num){}

/**
 *
 *  GOOD解除コールバック
 *
 *
**/
good.prototype.rejectCallback = function(id , status , num){}













