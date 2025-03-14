<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="领用订单号" prop="receiveOrderId" label-width="100px">
        <el-input v-model="queryParams.receiveOrderId" placeholder="领用订单号" clearable style="width: 150px"
                  @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleSyncToCms()"
                   :disabled="multiple" :loading="syncLoading">同步到CMS</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="vehicleNeedList" @selection-change="handleSelectionChange">
       <el-table-column type="selection" align="center" />
      <el-table-column label="序号" align="center" type="index" show-overflow-tooltip/>
      <el-table-column label="领用单号" align="center" prop="receiveOrderId" show-overflow-tooltip>
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.receiveOrderId }}</a>
        </template>
      </el-table-column>
      <el-table-column label="仓库地点" align="center" prop="stockLocation" show-overflow-tooltip/>
      <el-table-column label="仓库地点名称" align="center" prop="stockLocationName" show-overflow-tooltip/>
      <el-table-column label="CMS同步状态" align="center" prop="cmsSyncStatus" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_vehicle_syncstatus" :value="scope.row.cmsSyncStatus" />
        </template>
      </el-table-column>
      <el-table-column label="CMS实际出库" align="center" prop="vehicleOrderCode" show-overflow-tooltip>
        <template slot-scope="scope">
          <a v-if="scope.row.actualOutList && scope.row.actualOutList.length > 0"
             href="javascript:void(0);" @click="handleActualOut(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.actualOutList[0].vehicleOrderCode }}</a>
          <el-row v-else> 未反馈实际出库信息 </el-row>
        </template>
      </el-table-column>
      <el-table-column label="TMS同步状态" align="center" prop="tmsSyncStatus" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_vehicle_syncstatus" :value="scope.row.tmsSyncStatus" />
        </template>
      </el-table-column>
      <el-table-column label="TMS入场申请" align="center" prop="tmsCarIn" show-overflow-tooltip>
        <template slot-scope="scope">
          <a v-if="scope.row.tmsCarIn"
             href="javascript:void(0);" @click="handleActualOut(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.tmsCarIn }}</a>
          <a v-else
             href="javascript:void(0);" @click="handleActualOut(scope.row)"
             style="font-style:italic;text-decoration:underline;"> 未填写车辆入场申请 </a>
        </template>
      </el-table-column>
      <el-table-column label="TMS绑定送货包材入场" align="center" prop="srmPackagingDelivery" show-overflow-tooltip>
        <template slot-scope="scope">
          <a v-if="scope.row.srmPackagingDelivery"
             href="javascript:void(0);" @click="handleBindingDelivery(scope.row)"
             style="font-style:italic;text-decoration:underline;">{{ scope.row.srmPackagingDelivery }}</a>
          <a v-else
             href="javascript:void(0);" @click="handleBindingDelivery(scope.row)"
             style="font-style:italic;text-decoration:underline;"> 未绑定包材商送货单 </a>
        </template>
      </el-table-column>

    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
                @pagination="getList" />

    <!-- 添加或修改载具需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancel();releaseClash()" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成载具需求单</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
                     @click="handleDelete">删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open=false">关闭</el-button>
          <el-divider style="margin: 0;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="row" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="领用订单号" prop="receiveOrderId" label-width="120px">
              <el-input v-model="row.receiveOrderId" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存地点" prop="stockLocation" label-width="120px">
              <el-select v-model="row.stockLocation" style="width:100%" @change="stockLocationChange">
                <el-option key=""       label="请选择"         value="" />
                <el-option v-for="item in stockLocationList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddMaterial">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()"
                       :disabled="multiple2">删除物料</el-button>
          </el-col>
        </el-row>
        <el-table border :data="row.list" v-loading="loadingDetail" height="300" style="margin-top: 10px;"
                  @selection-change="handMaterial2">
          <el-table-column type="selection" min-width="55" align="center" fixed="left"/>
          <el-table-column type="index" label="序号" min-width="55" align="center"/>
          <el-table-column label="物料编码" align="center" key="materialCode" prop="materialCode" show-overflow-tooltip />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" show-overflow-tooltip />
          <el-table-column label="需求数量" align="center" key="qty" prop="qty"/>
        </el-table>
      </el-form>
      <br>
    </el-dialog>
    <!-- 查看实际出库信息对话框 -->
    <el-dialog center :title="title" :visible.sync="openActualOut" width="65%" append-to-body align="center"
               :close-on-click-modal="false" @close="openActualOut = false" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="openActualOut = false">关闭</el-button>
          <el-divider style="margin: 0;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="row" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="领用订单号" prop="receiveOrderId" label-width="120px">
              <el-input v-model="row.receiveOrderId" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存地点" prop="stockLocation" label-width="120px">
              <el-select v-model="row.stockLocation" style="width:100%" @change="stockLocationChange" disabled>
                <el-option key=""       label="请选择"         value="" />
                <el-option v-for="item in stockLocationList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="row.actualOutList" height="300" style="margin-top: 10px;">
          <el-table-column type="index" label="序号" min-width="55" align="center"/>
          <el-table-column label="载具NO" align="center" key="vehicleCode" prop="vehicleCode" show-overflow-tooltip />
          <el-table-column label="载具名称" align="center" key="vehicleName" prop="vehicleName" show-overflow-tooltip />
          <el-table-column label="载具数量" align="center" key="vehicleQty" prop="vehicleQty"/>
        </el-table>
      </el-form>
      <br>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="65%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>

      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料编码:" >
          <el-input v-model="MaterialCode" placeholder="物料编码" clearable
                    @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="vehicleList" v-loading="loadingTable" height="480" :row-key="getrowkeys"  ref="table">
        <el-table-column type="index" label="序号" min-width="55" align="center" />
        <el-table-column label="物料编码" align="center" key="MaterialCode" prop="MaterialCode" show-overflow-tooltip />
        <el-table-column label="物料名称" align="center" key="MaterialName" prop="MaterialName" show-overflow-tooltip />
        <el-table-column label="库存地点" align="center" key="StockLocation" prop="StockLocation" show-overflow-tooltip />
        <el-table-column label="库存数量" align="center" key="Qty" prop="Qty" show-overflow-tooltip />
        <el-table-column label="单位" align="center" key="Unit" prop="Unit" show-overflow-tooltip />
        <el-table-column label="需求数量" align="center" key="demandNum" prop="demandNum" show-overflow-tooltip>
          <template slot-scope="scope">
            <el-input v-model="scope.row.demandNum" maxlength="10" type="text" size="small"
                      placeholder="请输入整数" required />
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
    <!-- 绑定包材商送货单页面弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openBindingDelivery" width="65%" append-to-body align="center"
               :close-on-click-modal="false"  @submit.native.prevent>

      <el-form size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check">确 定 </el-button>
        </el-form-item>
        <el-form-item label="送货单号:" >
          <el-input v-model="queryParamsDelivery.docNo" placeholder="送货单号" clearable
                    @keyup.enter.native="handleBindingDelivery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleBindingDelivery">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryDelivery">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="deliveryList" v-loading="loadingTable" height="480" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" min-width="55" align="center" />
        <el-table-column type="index" label="序号" min-width="55" align="center" />
        <el-table-column label="送货单号" align="center" key="docNo" prop="docNo" show-overflow-tooltip>
          <template slot-scope="scope">
            <a href="javascript:void(0);" @click="handleDeliveryDetail(scope.row)"
               style="font-style:italic;text-decoration:underline;">{{ scope.row.docNo }}</a>
          </template>
        </el-table-column>
        <el-table-column label="唯一码" align="center" key="uniCode" prop="uniCode" show-overflow-tooltip />
        <el-table-column label="运输信息行号" align="center" key="tDocLine" prop="tDocLine" show-overflow-tooltip />
        <el-table-column label="车牌号" align="center" key="carNumber" prop="carNumber" show-overflow-tooltip />
        <el-table-column label="挂车车牌号" align="center" key="carNumber2" prop="carNumber2" show-overflow-tooltip />
      </el-table>

      <pagination v-show="deliveryListTotal > 0" :total="deliveryListTotal" :page.sync="queryParamsDelivery.pageNum" :limit.sync="queryParamsDelivery.pageSize"
                  @pagination="handleBindingDelivery" />
    </el-dialog>
    <!-- 绑定包材商送货单页面查看送货单详情弹出框 -->
    <el-dialog center :title="title" :visible.sync="openDeliveryDetail" width="85%" append-to-body align="center"
               :close-on-click-modal="false" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="openDeliveryDetail = false">关闭</el-button>
          <el-divider style="margin: 0;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="deliveryRow" label-width="90px">
        <el-row :gutter="24">
          <el-col :span="6">
            <el-form-item label="送货单编号" prop="docNo" >
              <el-input v-model="deliveryRow.docNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="唯一码" prop="uniCode" >
              <el-input v-model="deliveryRow.uniCode" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="订单类型编码" prop="sType" >
              <el-input v-model="deliveryRow.sType" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="订单类型名称" prop="sTypeName" >
              <el-input v-model="deliveryRow.sTypeName" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="6">
            <el-form-item label="供应商编码" prop="supplierNum">
              <el-input v-model="deliveryRow.supplierNum" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="供应商名称" prop="supplierName">
              <el-input v-model="deliveryRow.supplierName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="操作类型" prop="opType">
              <el-select v-model="deliveryRow.opType" style="width:100%" disabled>
                <el-option key=""       label="请选择"         value="" />
                <el-option v-for="item in opTypeList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="发货人" prop="shipper">
              <el-input v-model="deliveryRow.shipper" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="6">
            <el-form-item label="发货电话" prop="shipperPhone">
              <el-input v-model="deliveryRow.shipperPhone" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="发货地址" prop="shipAddress">
              <el-input v-model="deliveryRow.shipAddress" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="省（发货）" prop="shipProvince">
              <el-input v-model="deliveryRow.shipProvince" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="市（发货）" prop="shipCity">
              <el-input v-model="deliveryRow.shipCity" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="6">
            <el-form-item label="区（发货）" prop="shipArea">
              <el-input v-model="deliveryRow.shipArea" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="街道(发货)" prop="shipTown">
              <el-input v-model="deliveryRow.shipTown" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="收货人电话" prop="cContact">
              <el-input v-model="deliveryRow.cContact" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="收货人地址" prop="cAddress">
              <el-input v-model="deliveryRow.cAddress" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="6">
            <el-form-item label="收货联系人" prop="cMan">
              <el-input v-model="deliveryRow.cMan" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="制单人" prop="maker">
              <el-input v-model="deliveryRow.maker" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="制单日期" prop="makerTime">
              <el-input v-model="deliveryRow.makerTime" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="发货单备注" prop="description">
              <el-input v-model="deliveryRow.description" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="6">
            <el-form-item label="承运单号" prop="logisticsCarrierDocNo">
              <el-input v-model="deliveryRow.logisticsCarrierDocNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="承运商名称" prop="carrier">
              <el-input v-model="deliveryRow.carrier" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="运输信息行号" prop="tDocLine">
              <el-input v-model="deliveryRow.tDocLine" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="司机名" prop="driver">
              <el-input v-model="deliveryRow.driver" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="6">
            <el-form-item label="司机联系电话" prop="driverPhone">
              <el-input v-model="deliveryRow.driverPhone" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="车牌号" prop="carNumber">
              <el-input v-model="deliveryRow.carNumber" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="挂车车牌号" prop="carNumber2">
              <el-input v-model="deliveryRow.carNumber2" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="deliveryRow.list"  style="margin-top: 10px;">
          <el-table-column type="index" label="序号" min-width="55" align="center"/>
          <el-table-column label="采购订单号" align="center" key="poNo" prop="poNo" show-overflow-tooltip width="100px"/>
          <el-table-column label="单据行号" align="center" key="docLine" prop="docLine" show-overflow-tooltip />
          <el-table-column label="物料编号" align="center" key="materNum" prop="materNum" show-overflow-tooltip />
          <el-table-column label="物料名称" align="center" key="materName" prop="materName" show-overflow-tooltip />
          <el-table-column label="规格" align="center" key="specs" prop="specs" show-overflow-tooltip />
          <el-table-column label="批号" align="center" key="batch" prop="batch" show-overflow-tooltip />
          <el-table-column label="计划数量" align="center" key="planNum" prop="planNum" show-overflow-tooltip />
          <el-table-column label="已分配数量" align="center" key="allotNum" prop="allotNum" show-overflow-tooltip />
          <el-table-column label="本次送货数量" align="center" key="shipNum" prop="shipNum" show-overflow-tooltip />
          <el-table-column label="单位" align="center" key="mUnit" prop="mUnit" show-overflow-tooltip />
          <el-table-column label="期望发货时间" align="center" key="expectedTakeOutTime" prop="expectedTakeOutTime" show-overflow-tooltip />
          <el-table-column label="期望收货时间" align="center" key="expectedTakeInTime" prop="expectedTakeInTime" show-overflow-tooltip />
          <el-table-column label="收货仓库编码" align="center" key="site" prop="site" show-overflow-tooltip />
          <el-table-column label="收货仓库名称" align="center" key="siteName" prop="siteName" show-overflow-tooltip />
          <el-table-column label="下单工厂编码" align="center" key="owner" prop="owner" show-overflow-tooltip />
          <el-table-column label="下单工厂名称" align="center" key="ownerName" prop="ownerName" show-overflow-tooltip />
          <el-table-column label="内向交货单号" align="center" key="inwardDeliveryNo" prop="inwardDeliveryNo" show-overflow-tooltip width="100px"/>
        </el-table>
      </el-form>
      <br>
    </el-dialog>

  </div>
</template>
<script>
import {
  getVehicleNeedList,
  getVehicleList,
  updateVehicleNeed,
  addVehicleNeed,
  syncToCms,
  deleteVehicleNeed,
  getDeliveryList
} from "@/api/system/apiVehicleNeed";
import { SelectionChangeMaterial } from "@/api/system/sale/demand";
import { selectAllByTemplateCode} from "@/api/system/groupTemplate"
import {releaseClash, verifyClash} from "../../../../api/system/utils/utilsController";
export default {
  name: "Order",
  dicts: ['sys_normal_disable', 'sale_order_type', 'sale_order_level', 'sale_order_billstatus', 'sale_order_fromtype', 'tb_vehicle_syncstatus'],
  data() {
    return {
      redisClashKey: 'logistics_sale_order',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      syncLoading: false,
      // 当前行
      row: {},
      // 空载具列表
      vehicleList: [],
      // 添加物料查询条件
      MaterialCode: "",
      aaflag: true,
      addFlagIsShow1: true,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请单表格
      groupTemplateList: [],
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      pagelist: [],
      materialButten: false,
      loadingTable4: true,
      billStatus: null,
      currentDataId: null,
      addFlag: false,
      showFlag: false,
      dateRange: [],
      disOrde: false,
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩层
      loadingTable: true,
      loadingDetail: false,
      materialList: [],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple1: true,
      // 非多个禁用
      multiple2: true,
      multiple3: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      // 物料需求单对象表格数据
      vehicleNeedList: [],
      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询企业NO下拉框
      customerList: [],
      // 查询需求单下拉框
      saleDemandList: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        receiveOrderId: '',
      },
      //新增页面添加物料模板弹出参数
      queryParamsGroupTemplate: {
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,

      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        materialName: null,
      },
      //修改时的回显
      materialPricesList: {
        ids: [],
        customerCode: null,
        orderType: null,
      },
      // 表单参数
      form: {
        arriveTime: null,
        multipleSelection: [],
      },
      // 表单校验
      rules: {
        stockLocation: [
          {required: true, message: "请选择库存地点", trigger: "blur"}
        ],
      },
      stockLocationList: [
        {label: "库外暂存区", value: "LTK-KW"},
        {label: "共缘服务中心", value: "ICS-GC"},
        {label: "供应商仓库", value: "GYS-DD"},
        {label: "南厂区包装车间", value: "BZ-CX"},
        {label: "包材立体库", value: "LTK-PM"},
        {label: "其他部门地点", value: "BM-DD"},
        {label: "成品立体库", value: "LTK-FG"},
        {label: "空瓶周转车间", value: "LTK-KP"}
      ],
      // 实际出库信息弹窗
      openActualOut: false,
      // 绑定包材商送货单弹窗
      openBindingDelivery: false,
      // 包材送货单列表
      deliveryList: [],
      // 包材送货单总条数
      deliveryListTotal: 0,
      // 包材商送货单查询条件
      queryParamsDelivery: {
        docNo: "",
        pageNum: 1,
        pageSize: 10,
      },
      // 包材商送货单详情弹窗
      openDeliveryDetail: false,
      // 当前送货单详情
      deliveryRow: {},
      // 操作类型列表
      opTypeList: [
        {label: "新增 / 更新", value: "0"},
        {label: "取消", value: "2"},
      ]
    };
  },
  created() {
    this.getList();
  },
  destroyed() {
    //释放单据号
    this.releaseClash();
  },
  methods: {
    async handleSyncToCms() {
      if (this.ids.length > 1) {
        this.$modal.msgError("同时只能处理一条单据");
        return
      }
      try {
        await this.$modal.confirm('是否确认同步到CMS');
      } catch (error) {
        return;
      }
      const id = this.ids[0];
      const row = this.vehicleNeedList.find(item => item.id === id);
      if (row.cmsSyncStatus === '1') {
        this.$modal.msgError("该单据已同步到CMS");
        return;
      }
      const body = {
        "ReceiveOrderID": row.receiveOrderId,
        "StockLocation": row.stockLocation,
        "StockLocationName": this.stockLocationList.find(item => item.value === row.stockLocation).label,
        "Line": row.list.map(item => ({
          "ReceiveOrderIDLine": item.receiveOrderIdLine,
          "MaterialCode": item.materialCode,
          "MaterialName": item.materialName,
          "Qty": item.qty,
        }))
      }
      this.syncLoading = true;
      syncToCms(body).then(response => {
        this.$modal.msgSuccess("同步成功");
        this.getList();
      }).finally(() => {
        this.syncLoading = false;
      })
    },
    stockLocationChange() {
      this.row.list = []
    },
    getrowkeys(row) {
      return row.id
    },
    /** 查询载具需求单对象列表 */
    getList() {
      this.loading = true;
      getVehicleNeedList(this.addDateRange(this.queryParams)).then(response => {
        this.vehicleNeedList = response.rows;
        this.total = response.total;
      }).finally(() => {
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.aaflag = true
      this.open = false;
      this.reset();
      this.multiple3 = true;
      this.saleDemandList = [];
      this.materialButten = false;
    },
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;

    },
    // 表单重置
    reset() {
      this.row = {};
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 重置包材商送货单查询条件操作 */
    resetQueryDelivery() {
      this.queryParamsDelivery = {
        docNo: "",
        pageNum: 1,
        pageSize: 10,
      }
      this.handleBindingDelivery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.addFlagIsShow1 = true;
      this.addFlag = true;
      this.showFlag = false;
      this.open = true;
      this.title = "新增载具需求单";
      //回显下一个会生成的订单编号
      this.row.receiveOrderId = '自动生成'
    },
    /** 修改按钮操作 */
    async handleUpdate(row) {
/*
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.saleOrderCode);
      //
      if (!verifyFlag) {
        //禁止选择
        this.currBusiBillCode = null;
        return;
      }
      //////////////释放上一个单据 End//////////////////
*/
      this.addFlagIsShow1 = false;
      this.saleDemandList = [];
      this.addFlag = false;
      this.showFlag = true;
      this.multiple3 = false; // 编辑时可添加物料
      this.reset();
      this.open = true;
      this.title = "修改载具需求单";
      const id = row.id || this.ids
      this.row = JSON.parse(JSON.stringify(row));
      this.billStatus = row.billStatus;
      this.currentDataId = id;
    },
    /** 查看实际出库 */
    async handleActualOut(row) {
      this.openActualOut = true;
      this.title = "实际出库信息";
      this.row = JSON.parse(JSON.stringify(row));
    },
    //新增页面添加物料操作按钮
    async handleAddMaterial() {
      try {
        await this.$refs['form'].validate();
      } catch (error) {
        return;
      }
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.loadingTable = true;
      const requestBody = {
        "StockLocation": this.row.stockLocation,
        "MaterialCode": ""
      }
      await getVehicleList(requestBody).then(response => {
        this.vehicleList = response.data;
      }).finally(() => {
        this.loadingTable = false;
      });
      this.$nextTick(() => {
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    // 点击绑定包材商送货单按钮
    async handleBindingDelivery() {
      this.openBindingDelivery = true;
      this.titleMaterial = "绑定包材商送货单";
      this.loadingTable = true;
      await getDeliveryList(this.queryParamsDelivery).then(response => {
        this.deliveryList = response.rows;
        this.deliveryListTotal = response.total;
      }).finally(() => {
        this.loadingTable = false;
      });
      this.$nextTick(() => {
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    // 点击绑定包材商送货单号查看详情
    async handleDeliveryDetail(row) {
      this.deliveryRow = JSON.parse(JSON.stringify(row));
      this.openDeliveryDetail = true;
      this.title = "包材商送货单详情";
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist = [];
      var ids = [];
      for (var i = 0; i < this.form.saleList.length; i++) {
        ids.push(this.form.saleList[i].id)

      }

      if (this.form.orderType != '' && this.form.customerCode != '' && this.form.orderType != null && this.form.customerCode != null) {
        let index = null;
        for (var i = 0; i < this.form.customerCode.length; i++) {
          if (this.form.customerCode[i] == ')') {
            index = i;
          }
        }
        this.queryParamsMaterialCode.ids = ids + '';
        this.queryParamsMaterialCode.customerCode = this.form.customerCode.slice(1, index);
        this.queryParamsMaterialCode.orderType = this.form.orderType;

        this.loadingTable = true;
        SelectionChangeMaterial1(this.queryParamsMaterialCode).then(response => {
          if (response.rows == [] || response.rows.length === 0) {

            var ids = [];
            for (var i = 0; i < this.form.saleList.length; i++) {
              ids.push(this.form.saleList[i].id)
            }
            this.queryParamsMaterialCode.ids = ids + '';
            SelectionChangeMaterial(this.queryParamsMaterialCode).then(r => {
              this.materialList = r.rows;
              this.totalMaterial = r.total;
              this.loadingTable = false;

            });
          } else {
            for (var i = 0; i < response.rows.length; i++) {
              if (response.rows[i].pricePricing == 0) {
                response.rows[i].pricePricing = '';

              }
            }
            this.materialList = response.rows;
            this.totalMaterial = response.total;
            this.loadingTable = false;
          }

        });
      }
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.loadingTable = true;
      const requestBody = {
        "StockLocation": this.row.stockLocation,
        "MaterialCode": this.MaterialCode
      }
      getVehicleList(requestBody).then(response => {
        this.vehicleList = response.data;
      }).finally(() => {
        this.loadingTable = false;
      });
      this.$nextTick(() => {
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.MaterialCode = "";
      this.handleQueryMaterial();
    },
    /** 验证添加物料按钮表格数据完整性 */
    validateTableData() {
      if (this.form.multipleSelection.length === 0) {
        this.$modal.msgError("请输入指定载具的需求数量");
        return false;
      }
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        if (this.form.multipleSelection[i].demandNum == null || this.form.multipleSelection[i].demandNum == '') {
          this.$modal.msgError("请填写需求数量,操作失败");
          return false;
        }
        if (this.form.multipleSelection[i].demandNum > this.form.multipleSelection[i].Qty) {
          this.$modal.msgError("需求数量不能大于库存数量");
          return false;
        }
      }
      return true;
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },
    //新增页面表格数据多选框内容
    handMaterial2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },
    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      this.form.multipleSelection = this.vehicleList.filter(item => item.demandNum !== null && item.demandNum !== '' && item.demandNum !== undefined);
      if (!this.validateTableData()) {
        return;
      }
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        // 移除已存在的
        this.row.list = this.row.list.filter(item => item.materialCode !== this.form.multipleSelection[i].MaterialCode)
        this.row.list.push({
          "materialCode": this.form.multipleSelection[i].MaterialCode,
          "materialName": this.form.multipleSelection[i].MaterialName,
          "qty": this.form.multipleSelection[i].demandNum,
        });
      }
      this.$modal.msgSuccess("添加物料成功");
      this.MaterialCode = "";
      this.form.multipleSelection = [];
      this.openMaterial = false;

    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      this.$refs["form"].validate(valid => {
        this.disOrde = false;
        if (valid) {
          if (this.row.id != null) {
            // 已经同步到CMS的不允许保存修改
            if (this.row.cmsSyncStatus === '1') {
              this.$modal.msgError("该单据已同步到CMS，不能修改");
              return;
            }
            if (!this.validateTableData3()) {
              return;
            }
            updateVehicleNeed(this.row).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });

          } else {
            if (!this.validateTableData2()) {
              // this.disOrde = false;
              return;
            }
            if (this.form.totalMoney == null || this.form.totalMoney == '') {
              this.form.totalMoney = 0
            }
            // 组装其他字段
            this.row.stockLocationName = this.stockLocationList.find(item => item.value === this.row.stockLocation).label;
            for (let i = 0; i < this.row.list.length; i++) {
              this.row.list[i].receiveOrderIdLine = i + 1;
            }
            addVehicleNeed(this.row).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getList();
            }).catch(msgError => {
              this.disOrde = false;
            });
          }
        }
      });
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.row.list.length === 0) {
        this.$modal.msgError("请添加物料数据");
        return false;
      }
      return true;
    },
    //修改时候的验证
    validateTableData3() {
      if (this.row.list.length === 0) {
        this.$modal.msgError("不能没有物料数据");
        return false;
      }
      return true;
    },
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.row.list.filter((v) => this.form.multipleSelection2.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("删除成功");
      this.row.list = newArr;
      this.loadingDetail = false;
      this.materialButten = false;
    },
    /** 删除按钮操作 */
    handleDelete() {
      // 已经同步到CMS的单据不允许删除
      if (this.row.cmsSyncStatus === '1') {
        this.$modal.msgError("该单据已同步到CMS，不能删除");
        return;
      }
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function () {
        return deleteVehicleNeed(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('sale/order/export', {
        ...this.queryParams
      }, `order${new Date().getTime()}.xlsx`)
    },
    //查询新增页面添加物料模板按钮表格中的数据
    handleQueryGroupTemplate() {
      this.loadingTable4 = true;
      selectAllByTemplateCode(this.queryParamsGroupTemplate).then(response => {
        this.groupTemplateList = response.rows;
        this.totalGroupTemplate = response.total;
        this.loadingTable4 = false;
      });
    },
    /**
     * 释放冲突单据号
     * @param releaseBusiBillCode 要释放的单据号
     */
    releaseClash(releaseBusiBillCode) {
      //验证单据冲突
      let releaseCode = releaseBusiBillCode == null ? this.currBusiBillCode : releaseBusiBillCode;
      if (releaseCode === null || releaseCode === '' || releaseCode === undefined || this.clashedBusiBillCode === releaseCode) {
        return;
      }
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode: releaseCode
      }
      releaseClash(verifyClashParams).then(response => {
      })
    },
    /**
     * 验证冲突单据号
     * @param busiBillCode  要验证的单据号
     * @returns {Promise<boolean>}
     */
    async verifyClashMth(busiBillCode) {
      let verifyFlag = false
      if (busiBillCode === null || busiBillCode === '' || busiBillCode === undefined) {
        return verifyFlag;
      }
      //验证单据冲突
      this.currBusiBillCode = busiBillCode
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode: busiBillCode
      }
      await verifyClash(verifyClashParams).then(response => {
        verifyFlag = true
        this.clashedBusiBillCode = '';
      }).catch(error => {
        verifyFlag = false
        this.clashedBusiBillCode = busiBillCode;
      });
      return verifyFlag
    }
  }
};
</script>
