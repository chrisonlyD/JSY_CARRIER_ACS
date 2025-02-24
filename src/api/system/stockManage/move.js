import request from '@/utils/request'

// 查询移库表列表
export function listMaterialTransfer(query) {
    return request({
        url: '/system/stockMove/move/list',
        method: 'get',
        params: query
    })
}

// 查询移库表详细
export function getMove(id) {
    return request({
        url: '/system/stockMove/move/' + id,
        method: 'get'
    })
}

// 新增移库表
export function addMove(data) {
    return request({
        url: '/system/stockMove/move',
        method: 'post',
        data: data
    })
}
// 酒厂内部移库
export function addMove11(data) {
  return request({
      url: '/system/stockMove/move/jc',
      method: 'post',
      data: data
  })
}

//回显下一个会生成的物料移库过账单编号和制单人
export function getMoveNo(query) {
    return request({
      url: '/system/stockMove/move/moveNo',
      method: 'get',
      params: query
    })
}
//回显下一个会生成的包材商到老窖NO和制单人
export function getMoveNo1(query) {
  return request({
    url: '/system/stockMove/move/moveNo1',
    method: 'get',
    params: query
    })
}

        // 查询新增页面添加物料弹出框表格的数据
export function SelectionChangeMaterial(query) {
    return request({
      url: '/system/stockMove/move/materialList',
      method: 'get',
      params: query
    })
}

        // 查询新增页面添加物料弹出框表格的数据
export function SelectionChangeMaterialNew(query) {
    return request({
      url: '/system/stockMove/move/materialListNew',
      method: 'get',
      params: query
    })
}


  // 查询库位列表
export function liststock(query) {
    return request({
        url: '/system/stockMove/move/listStock',
        method: 'get',
        params: query
    })
  }




  // 包材商交货转移功能，查询酒企绑定的库位
  export function getjq(query) {
    return request({
        url: '/system/stockMove/move/getjq',
        method: 'get',
        params: query
    })
  }

// 新增移库表
export function addMoveDelivery(data) {
    return request({
        url: '/system/stockMove/move/addMoveDelivery',
        method: 'post',
        data: data
    })
}

// 新增移库表
export function addMoveDelivery1(data) {
    return request({
        url: '/system/stockMove/move/addMoveDelivery1',
        method: 'post',
        data: data
    })
}
// 查询包材商到货绑定托盘托盘绑定模块列表
export function listBcsVehicle(query) {
    return request({
        url: '/system/stockMove/move/listBcsVehicle',
        method: 'get',
        params: query
    })
  }

//根据移库单号查询原始库位再查询具体的包材商
export function selectSrcLocationByStockMoveCode(stockMoveCode){
    return request({
        url: '/system/stockMove/move/selectSrcLocationByStockMoveCode/'+stockMoveCode,
        method: 'get',
    })
}


  // 查询在包材处的托盘
export function vehicleList(query) {
    return request({
        url: '/system/stockMove/move/vehicleList',
        method: 'get',
        params: query
    })
  }

// 包材到老窖托盘的绑定
export function bcsdljPalletBinding(data) {
    return request({
      url: '/system/stockMove/move/bcsdljPalletBinding',
        method: 'post',
        data: data
    })
  }
