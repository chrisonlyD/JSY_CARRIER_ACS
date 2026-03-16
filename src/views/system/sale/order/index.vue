<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="订单类型" prop="orderType" label-width="60px">
        <el-select v-model="queryParams.orderType" placeholder="订单类型" clearable style="width: 120px" @keyup.enter.native="handleQuery">
          <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="订单级别" prop="orderLevel" label-width="60px">
        <el-select v-model="queryParams.orderLevel" placeholder="订单级别" clearable style="width: 100px" @keyup.enter.native="handleQuery">
          <el-option v-for="dict in dict.type.sale_order_level" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="审核状态" prop="billStatus" label-width="60px">
        <el-select v-model="queryParams.billStatus" placeholder="审核状态" clearable style="width: 100px" @keyup.enter.native="handleQuery">
          <el-option v-for="dict in dict.type.sale_order_billstatus" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="销售订单NO" prop="saleOrderCode" label-width="100px">
        <el-input v-model="queryParams.saleOrderCode" placeholder="请输入销售订单NO" clearable style="width: 150px"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 210px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['sale:order:add']">新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled
          v-hasPermi="['sale:order:export']">导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="orderList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index"  show-overflow-tooltip/>
      <el-table-column label="订单类型" align="center" prop="orderType" width="130" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sale_order_type" :value="scope.row.orderType" />
        </template>
      </el-table-column>
      <el-table-column label="销售需求单NO" align="center" prop="saleDemandCode" width="180" show-overflow-tooltip>
      </el-table-column>
      <el-table-column label="销售订单号" align="center" prop="saleOrderCode" width="180" show-overflow-tooltip>
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.saleOrderCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="客户NO " align="center" prop="customerCode"  show-overflow-tooltip/>
      <el-table-column label="客户名称 " align="center" prop="tbCustomer.customerName" width="130"  show-overflow-tooltip/>
      <el-table-column label="订单级别" align="center" prop="orderLevel" width="80" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sale_order_level" :value="scope.row.orderLevel" />
        </template>
      </el-table-column>
      <el-table-column label="SRM订单号 " align="center" prop="srmEsPoNumber" width="150" show-overflow-tooltip/>
      <el-table-column label="包材成品 " align="center" prop="packingMaterialFinishedName" width="150" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.packingMaterialFinishedCode==null?'':'('+scope.row.tbPackingFinished.packingMaterialFinishedCode+')'+scope.row.tbPackingFinished.tbPackingMaterialFinishedName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="包材组件 " align="center" prop="packingMaterialAssemblyName" width="150" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.packingMaterialAssemblyCode==null?'':'('+scope.row.packingMaterialAssemblyCode+')'+scope.row.tbPackingAssembly.packingMaterialAssemblyName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="销售人员 " align="center" prop="createBy" show-overflow-tooltip/>
      <el-table-column label="订单总价 " align="center" prop="totalMoney" show-overflow-tooltip/>
      <el-table-column label="到货时间" align="center" prop="arriveTime" width="160" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arriveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单来源" align="center" prop="fromType" width="110" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sale_order_fromtype" :value="scope.row.fromType" />
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="billStatus" fixed="right" show-overflow-tooltip>
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sale_order_billstatus" :value="scope.row.billStatus" />
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="billDesc"  show-overflow-tooltip/>
      <el-table-column label="制单人" align="center" prop="createBy"  show-overflow-tooltip/>
      <el-table-column label="制单时间" align="center" prop="createTime" width="180" fixed="right" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel();releaseClash()" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成销售订单</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
            @click="handleDelete()">删除</el-button>
          <!-- <el-button type="primary" size="mini" icon="el-icon-printer" disabled>打印</el-button>
          <el-button type="primary" size="mini" icon="el-icon-download" disabled>数据导出</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open=false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售订单NO" prop="saleOrderCode" label-width="120px">
              <el-input v-model="form.saleOrderCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售需求单NO" prop="saleDemandCode" label-width="120px">
              <el-select v-model="form.saleDemandCode" @click.native="releaseBusiBillCode = form.saleDemandCode"  clearable placeholder="请选择销售需求单" filterable
                @change="getMaterialAndpricesList()" :disabled="showFlag" style="width:100%">
                <el-option v-for="(item) in saleDemandList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售订单类型" prop="orderType" label-width="120px">
              <el-select style="width:100%" v-model="form.orderType" placeholder="请选择销售订单类型" clearable
                @change="getMaterialAndpricesList()">
                <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="订单级别 " prop="orderLevel" label-width="120px">
              <el-select style="width:100%" v-model="form.orderLevel" placeholder="请选择销售订单级别" clearable>
                <el-option v-for="dict in dict.type.sale_order_level" :key="dict.value" :label="dict.label"
                           :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="到货时间" prop="arriveTime" label-width="120px">
              <el-date-picker clearable v-model="form.arriveTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择到货时间" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业名称" prop="customerCode" label-width="120px">
              <el-select v-model="form.customerCode" clearable placeholder="请选择企业" filterable
                         @change="getMaterialAndpricesList()" style="width:100%">
                <el-option v-for="(item) in customerList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材成品NO" prop="packingMaterialFinishedCode" label-width="120px">
              <el-input v-model="form.packingMaterialFinishedCode"   disabled style="width:100%" placeholder="非选择组件创建"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyCode" disabled style="width:100%" placeholder="非选择组件创建"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SRM订单号" prop="srmEsPoNumber" label-width="120px">
              <el-input v-model="form.srmEsPoNumber" disabled style="width:100%" placeholder="SRM订单号"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述" prop="billDesc" label-width="120px">
              <el-input v-model="form.billDesc" type="text" placeholder="请输入内容" resize="none"  style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
              @click="handleAddMaterial" :disabled="multiple3">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()"
              :disabled="multiple2">删除物料</el-button>
              <el-button  type="primary" v-if="addFlagIsShow1" icon="el-icon-circle-plus-outline" size="mini"
                          @click="AddGroupTemplate" :disabled="materialButten">添加组件</el-button>
          </el-col>
        </el-row>
        <el-table border :data="form.saleList" v-loading="loadingDetail" height="300" @selection-change="handMaterial2"
          :summary-method="getSummaries" :show-summary="true" style="margin-top: 10px;">
          <el-table-column type="selection" label="序号" min-width="55" align="center" fixed="left"/>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="需求数量" align="center" key="demandNum" prop="demandNum" :show-overflow-tooltip="true" min-width="90px"
            v-if="addFlag"></el-table-column>
          <el-table-column label="订单数量" align="center"  key="saleNum" prop="saleNum" :show-overflow-tooltip="true" min-width="90px">
            <template slot-scope="scope">
              <el-input v-model="scope.row.saleNum" type="text" size="small" maxlength="10" oninput="value=value.replace(/[^\d]/g,'')"
                placeholder="请输入整数" required @input="getSummaries" />
            </template>
          </el-table-column>
          <el-table-column label="单价(元)" align="center" key="pricePricing" prop="pricePricing" min-width="80px" v-if="aaflag"
            :show-overflow-tooltip="true" >
            <template slot-scope="scope">
                <el-input   v-model="scope.row.pricePricing" type="text" size="small"  placeholder="单价"  @input="getTotalPrice1()" maxLength = '10'
                            oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''"   />
              </template>
              </el-table-column>
          <el-table-column label="总价(元)" align="center" key="subtotalMoney" prop="subtotalMoney" min-width="100px" v-if="aaflag"
            :show-overflow-tooltip="true" />
          <el-table-column label="备注" align="center" key="saleDesc" prop="saleDesc" :show-overflow-tooltip="true" min-width="120px">
            <template slot-scope="scope">
              <el-input v-model="scope.row.saleDesc" type="text" size="small" placeholder="请填写" required  />
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <br>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>

      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check"
            :disabled="multiple1">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料名称:" prop="materialName">
          <el-input v-model="queryParamsMaterialCode.materialName" placeholder="物料NO/物料名称" clearable
            @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial" height="480" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" min-width="55" align="center"  :reserve-selection="true"  fixed="left"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
          :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
          :show-overflow-tooltip="true" />
        <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
          :show-overflow-tooltip="true" />
        <el-table-column label="需求数量" align="center" key="demandNum" prop="demandNum" :show-overflow-tooltip="true" min-width="90px">
          <template slot-scope="scope">
            <el-input v-model="scope.row.demandNum" maxlength="10" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"
              placeholder="请输入整数" required />
          </template>
        </el-table-column>
        <el-table-column label="订单数量" align="center" key="saleNum" prop="saleNum" :show-overflow-tooltip="true" min-width="90px">
          <template slot-scope="scope">
            <el-input v-model="scope.row.saleNum" maxlength="10" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"
              placeholder="请输入整数" required @input="getTotalPrice1()" />
          </template>
        </el-table-column>
        <el-table-column label="单价(元)" align="center" key="pricePricing" prop="pricePricing" min-width="80px"  v-if="aaflag"
          :show-overflow-tooltip="true" >
          <template slot-scope="scope">
                <el-input   v-model="scope.row.pricePricing" type="text" size="small"  placeholder="单价"  @input="getTotalPrice1()" maxLength = '10'
                            oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''"   />
              </template>
              </el-table-column>
        <el-table-column label="总价(元)" align="center" key="subtotalMoney" prop="subtotalMoney" min-width="100px"  v-if="aaflag"
          :show-overflow-tooltip="true" />
        <el-table-column label="备注" align="center" key="saleDesc" prop="saleDesc" :show-overflow-tooltip="true" min-width="120px">
          <template slot-scope="scope">
            <el-input v-model="scope.row.saleDesc" type="text" size="small" placeholder="请填写" required />
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="getpage" />
    </el-dialog>

 <!-- 新增页面添加物料模板按钮弹出框 -->
 <el-dialog center :title="titleGroupTemplate" :visible.sync="openGroupTemplate"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelGroupTemplate" @submit.native.prevent >
      <el-form :model="queryParamsGroupTemplate"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item>
         <el-button type="primary" size="mini" @click="submitFormGroupTemplate" icon="el-icon-circle-check">确 定 &nbsp;&nbsp;&nbsp;</el-button>
        </el-form-item>
        <el-form-item label="组件名称/NO" prop="templateTitle" >
          <el-input
            v-model="queryParamsGroupTemplate.templateTitle"
            placeholder="组件名称/NO"
            clearable
            @keyup.enter.native="handleQueryGroupTemplate"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryGroupTemplate">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryGroupTemplate">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table border :data="groupTemplateList" v-loading="loadingTable4" @selection-change="handGroupTemPlate" height="580" :row-key="getrowkeys1"  ref="table1">
        <el-table-column type="selection" label="序号" width="55" align="center"  :reserve-selection="true"/>
        <el-table-column label="组件NO" align="center" key="templateCode" prop="templateCode" :show-overflow-tooltip="true" min-width="100"/>
        <el-table-column label="组件名称" align="center" key="templateTitle" prop="templateTitle" :show-overflow-tooltip="true" min-width="250"/>
        <el-table-column label="描述" align="center" key="templateDesc" prop="templateDesc" :show-overflow-tooltip="true" min-width="150"/>
        <el-table-column label="申请套数" align="center" key="ploidy" prop="ploidy"  :show-overflow-tooltip="true" min-width="100">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.ploidy" type="text" size="small"  oninput="value=value.replace(/[^\d]/g,'')" placeholder="请输入整数" required maxLength = '10' />
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="totalGroupTemplate>0"
        :total="totalGroupTemplate"
        :page.sync="queryParamsGroupTemplate.pageNum"
        :limit.sync="queryParamsGroupTemplate.pageSize"
        @pagination="handleQueryGroupTemplate"
      />
    </el-dialog>


  </div>
</template>
<style>
.el-table {
  overflow: visible !important;
}
</style>
<script>
import { listOrder, getOrder, delOrder, addOrder, updateOrder, SelectionChangeMaterial1, getOrderNo, getMaterialAndprices, getMaterialPrice } from "@/api/system/sale/order";
import { getCustomerCodeSelect, getDemandNo, getDemandDList,SelectionChangeMaterial } from "@/api/system/sale/demand";
import { selectAllByTemplateCode,selectMaterialTemplate} from "@/api/system/groupTemplate"
import {releaseClash, verifyClash} from "../../../../api/system/utils/utilsController";

export default {
  name: "Order",
  dicts: ['sys_normal_disable', 'sale_order_type', 'sale_order_level', 'sale_order_billstatus', 'sale_order_fromtype'],
  data() {
    return {
      redisClashKey: 'logistics_sale_order',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      aaflag:true,
      addFlagIsShow1: true,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请单表格
      groupTemplateList: [],
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      pagelist:[],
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
      loadingDetail: true,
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
      orderList: [],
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
        saleOrderCode: null,
        orderType: null,
        orderLevel: null,
        dateRange: []
      },
      //新增页面添加物料模板弹出参数
      queryParamsGroupTemplate:{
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
        customerCode: [
          { required: true, message: "企业不能为空", trigger: "blur" }
        ],
        arriveTime: [
          { required: true, message: "时间不能为空", trigger: "blur" }
        ],
        orderType: [
          { required: true, message: "请选择销售订单类型", trigger: "blur" }
        ],
        orderLevel: [
          { required: true, message: "请选择销售订单级别", trigger: "blur" }
        ],
      }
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
    getrowkeys(row) {
        return row.id
    },
    /** 查询物料需求单对象列表 */
    getList() {
      this.loading = true;
      listOrder(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.orderList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.aaflag=true
      this.open = false;
      this.reset();
      this.multiple3 = true;
      this.saleDemandList = [];
      this.materialButten = false;
    },
    // releaseClash(){
    //   //释放单据号
    //   this.releaseClash();
    // },
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;

    },
    cancelGroupTemplate() {
      this.openGroupTemplate = false;
      this.queryParamsGroupTemplate.templateTitle =  "";
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    //新增页面添加物料模板多选框
    handGroupTemPlate(val){
      this.form.multipleSelection3 = val;
    },
    //新增页面添加物料模板操作按钮
    AddGroupTemplate() {
      this.disabled = false
      this.openGroupTemplate = true;
      this.titleGroupTemplate = "添加组件";
      this.handleQueryGroupTemplate();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        saleDemandCode: null,
        customerCode: null,
        arriveTime: null,
        billStatus: "0",
        billDesc: null,
        srmEsPoNumber: null,
        status: "0",
        packingMaterialAssemblyCode:null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection: [],
        multipleSelection2: [],
        saleList: [],
        saleOrderCode: null,
        orderType: null,
        totalMoney: null
      };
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
    getrowkeys1(row) {
      return row.id
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.addFlagIsShow1 = true;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "创建销售订单";
      //回显下一个会生成的订单编号
      this.form.saleOrderCode = '自动生成'
      // getOrderNo().then(response => {
      //   this.form.saleOrderCode = response.data.saleOrderCode;
      //   this.form.createBy = response.data.createBy;
      // });
      this.getCustomerList();
      this.getDemandNoList();
      this.loadingDetail = true;
      this.loadingDetail = false;
    },
    /** 修改按钮操作 */
    async handleUpdate(row) {
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.saleOrderCode);
      //
      if(!verifyFlag){
        //禁止选择
        this.currBusiBillCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      this.addFlagIsShow1 = false;
      this.saleDemandList = [];
      this.addFlag = false;
      this.showFlag = true;
      this.multiple3 = false; // 编辑时可添加物料
      this.reset();
      this.open = true;
      this.title = "修改销售订单";
      const id = row.id || this.ids
      this.billStatus = row.billStatus;
      this.currentDataId = id;
      getOrder(id).then(response => {
        if(response.data.orderType=='xsxhzldd'){
            this.aaflag=false;
        }else{
          this.aaflag=true;
        }
        this.form = response.data;
        this.form.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
        if(response.data.tbPackingFinished==null){
          this.form.packingMaterialFinishedCode = response.data.packingMaterialFinishedCode;
        }else{
        this.form.packingMaterialFinishedCode = "(" + response.data.packingMaterialFinishedCode + ")" + response.data.tbPackingFinished.tbPackingMaterialFinishedName;
        }
        if(response.data.tbPackingAssembly==null){
          this.form.packingMaterialAssemblyCode = response.data.packingMaterialAssemblyCode;
        }else{
          this.form.packingMaterialAssemblyCode = "(" + response.data.packingMaterialAssemblyCode + ")" + response.data.tbPackingAssembly.packingMaterialAssemblyName;
        }
        response.data.tbCustomer.customerName = null;
        this.loadingDetail = true;
        this.form.saleList = response.data.tbSaleOrderDetails;
        response.data.tbSaleOrderDetails = [];
        this.loadingDetail = false;
      });
      this.getCustomerList();
    },
    //新增页面添加物料操作按钮
    handleAddMaterial() {
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 查询企业No下拉拉列表*/
    getCustomerList() {
      this.form.customerId = null;
      this.form.customerCode = null;
      getCustomerCodeSelect(this.form).then(response => {
        this.customerList = [];
        for (let i = 0; i < response.data.length; i++) {
          if(response.data[i].customerType!="gys"){
            this.customerList.push("(" + response.data[i].customerCode + ")" + response.data[i].customerName);
          }

        }
      });
    },
    onInput() {
      this.$forceUpdate();
    },
    //查询物料需求单单号
    getDemandNoList() {
      getDemandNo().then(response => {
        for (let i = 0; i < response.data.length; i++) {
          this.saleDemandList.push("(" + response.data[i].saleDemandCode + ")" + response.data[i].createBy);
        }
      });
    },
    //查询新增表格中的物料数据和价格
    async getMaterialAndpricesList() {
      this.aaflag=true
      if (this.showFlag) {
        if (this.form.orderType != '' && this.form.customerCode != '' && this.form.orderType != null && this.form.customerCode != null) {
          //修改的时候拉出不同客户不同销售类型的价格
          var ids = [];
          for (let i = 0; i < this.form.saleList.length; i++) {
            ids.push(this.form.saleList[i].id)
          }
          this.materialPricesList.ids = ids + '';
          this.materialPricesList.orderType = this.form.orderType;
          let index = null;
          for (var i = 0; i < this.form.customerCode.length; i++) {
            if (this.form.customerCode[i] == ')') {
              index = i;
            }
          }
          this.materialPricesList.customerCode = this.form.customerCode.slice(1, index);
          getMaterialPrice(this.materialPricesList).then(response => {
            if (response.data.length == 0) {
              for (let i = 0; i < this.form.saleList.length; i++) {
                this.form.saleList[i].pricePricing = '';
                this.form.saleList[i].subtotalMoney = '';
              }

            } else {
              for (let i = 0; i < this.form.saleList.length; i++) {
                this.form.saleList[i].pricePricing = '';
                this.form.saleList[i].subtotalMoney = '';
                for (let j = 0; j < response.data.length; j++) {
                  if (this.form.saleList[i].materialCode == response.data[j].materialCode) {
                    this.form.saleList[i].pricePricing = response.data[j].pricePricing;
                  }
                }
              }
            }
          });
        }
      } else {
        //////////////释放上一个单据 Start//////////////////
        let code = this.form.saleDemandCode
        if(!(code == null || code ==='' || code == undefined)){
          await this.releaseClash(this.releaseBusiBillCode);
          let verifyFlag = await this.verifyClashMth(code);
          //
          if(!verifyFlag){
            //清空表格数据
            this.form.saleList = []
            //禁止选择
            this.currBusiBillCode = null;
            this.form.saleDemandCode = null;
            return ;
          }
        }
        //////////////释放上一个单据 End//////////////////
        if (this.form.orderType != '' && this.form.customerCode != '' && this.form.orderType != null && this.form.customerCode != null) {
          this.materialButten = false;
          if(this.form.orderType == 'xsxhzldd'){
            //销售循环租赁订单
            this.aaflag=false
          }
          this.multiple3 = false;
        } else {
          this.materialButten = false;
          if(this.form.orderType == 'xsxhzldd'){
            //销售循环租赁订单
            this.aaflag=false
          }
          this.multiple3 = true;
        }
        this.form.saleList = [];
        let a = this.form.customerCode;
        let b = this.form.saleDemandCode;
        if (this.form.orderType != '' && this.form.customerCode != '' && this.form.saleDemandCode != '' && this.form.orderType != null && this.form.customerCode != null && this.form.saleDemandCode != null) {
          this.materialButten = false;
          if(this.form.orderType == 'xsxhzldd'){
            //销售循环租赁订单
            this.aaflag=false
          }
          this.multiple3 = true;
          let index = null;
          for (var i = 0; i < this.form.customerCode.length; i++) {
            if (this.form.customerCode[i] == ')') {
              index = i;
            }
          }
          this.form.customerCode = this.form.customerCode.slice(1, index);
          let index1 = null;
          for (var j = 0; j < this.form.saleDemandCode.length; j++) {
            if (this.form.saleDemandCode[j] == ')') {
              index1 = j;
            }
          }
          this.form.saleDemandCode = this.form.saleDemandCode.slice(1, index1);
          getMaterialAndprices(this.form).then(response => {
            for (var i = 0; i < response.data.length; i++) {
              if (response.data[i].pricePricing == 0) {
                response.data[i].pricePricing = '';
              }
              response.data[i].saleNum = response.data[i].demandNum;
              response.data[i].saleDesc = response.data[i].demandDesc;
            }
            this.form.saleList = response.data;
            this.form.customerCode = a;
            this.form.saleDemandCode = b;
            this.getTotalPrice();
          });
        } else {
          if (this.form.saleDemandCode != '' && this.form.saleDemandCode != null) {
            this.materialButten = false;
            if(this.form.orderType == 'xsxhzldd'){
              //销售循环租赁订单
              this.aaflag=false
            }
            this.multiple3 = true;
            let index1 = null;
            for (var j = 0; j < this.form.saleDemandCode.length; j++) {
              if (this.form.saleDemandCode[j] == ')') {
                index1 = j;
              }
            }
            this.form.saleDemandCode = this.form.saleDemandCode.slice(1, index1);
            getDemandDList(this.form).then(response => {
              this.form.saleList = response.data;
              this.form.customerCode="("+response.data[0].customerCode+")"+response.data[0].customerName
              this.form.packingMaterialAssemblyCode=response.data[0].packingMaterialAssemblyCode
              this.form.saleDemandCode = b;
            });
          }
        }
      }
    },
    //新增表格合计
    getTotalPrice() {
      for (var i = 0; i < this.form.saleList.length; i++) {
        let a = this.form.saleList[i].saleNum * this.form.saleList[i].pricePricing;
        this.form.saleList[i].subtotalMoney = Math.round(a * 100) / 100;
      }
    },
    //新增页面添加按钮总价
    getTotalPrice1() {
      for (var i = 0; i < this.materialList.length; i++) {
        let a = this.materialList[i].saleNum * this.materialList[i].pricePricing;
        this.materialList[i].subtotalMoney = Math.round(a * 100) / 100;
      }
    },
    //合计
    getSummaries(param) {
      this.getTotalPrice();
      const { columns, data } = param;
      const sums = [];
      if (columns !== undefined) {

        columns.forEach((column, index) => {
          if (index === 0) {
            sums[index] = '';
            return;
          } else if (index === 1) {
            sums[index] = '';
            return;
          } else if (index === 2) {
            sums[index] = '';
            return;
          } else if (index === 3) {
            sums[index] = '';
            return;
          } else if (index === 4) {
            sums[index] = '';
            return;
          }
          if (this.showFlag) {
            if (index === 5) {
              sums[index] = '合计';
              return;
            } else if (index === 7) {
              sums[index] = '';
              return;
            } else if (index === 8) {
              sums[index] = '';
              return;
            }

          } else {

            if (index === 5) {
              sums[index] = '';
              return;
            } else if (index === 6) {
              sums[index] = '合计';
              return;
            } else if (index === 8) {
              sums[index] = '';
              return;
            }
          }
          const values = data.map(item => Number(item[column.property]));
          if (!values.every(value => isNaN(value))) {
            sums[index] = values.reduce((prev, curr) => {
              const value = Number(curr);
              if (!isNaN(value)) {
                return prev + curr;
              } else {
                return prev;
              }

            }, 0);
            sums[index] = Math.round(sums[index] * 100) / 100;
            this.form.totalMoney = sums[index]
            sums[index] += ' 元';
          }

        });
      }
      return sums;

    },
      /** 记录分页之前的数据 */
    getpage(){
      if(this.pagelist.length===0){
      this.pagelist=this.materialList
      }else {
      this.materialList.forEach(item=>{
        let num = 0
          this.pagelist.some(val =>{
          num++
            if(val.id===item.id){
                val=item
            }else if(num===this.pagelist.length){
              this.pagelist.push(Object.assign({},item))
            }
          })
        })
}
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
        this.loadingTable = true;
        SelectionChangeMaterial1(this.queryParamsMaterialCode).then(response => {
          if(response.rows==[] || response.rows.length===0){

var ids = [];
 for (var i = 0; i < this.form.saleList.length; i++) {
 ids.push(this.form.saleList[i].id)
 }
 this.queryParamsMaterialCode.ids = ids + '';
 SelectionChangeMaterial(this.queryParamsMaterialCode).then(r => {
   this.materialList = r.rows;
   this.totalMaterial = r.total;
     this.loadingTable = false;
     for(let c =0 ;c<this.materialList.length;c++){
            for(let d =0 ;d<this.pagelist.length;d++){
                     if(this.materialList[c].id===this.pagelist[d].id){
                        this.materialList[c]=this.pagelist[d]
                     }
              }
         }
      });
}else{
for (var i = 0; i < response.rows.length; i++) {
if (response.rows[i].pricePricing == 0) {
 response.rows[i].pricePricing = '';

}
}
this.materialList = response.rows;
this.totalMaterial = response.total;
this.loadingTable = false;
for(let c =0 ;c<this.materialList.length;c++){
            for(let d =0 ;d<this.pagelist.length;d++){
                     if(this.materialList[c].id===this.pagelist[d].id){
                        this.materialList[c]=this.pagelist[d]
                     }
              }
         }
}


       });
      }
},
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist=[];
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
          if(response.rows==[] || response.rows.length===0){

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
          }else{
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
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleQueryMaterial();
    },

    /** 验证添加物料按钮表格数据完整性 */
    validateTableData() {
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        if (this.form.multipleSelection[i].demandNum == null || this.form.multipleSelection[i].demandNum == '') {
          this.$modal.msgError("请填写需求数量,操作失败");
          return false;
        }
        if (this.form.multipleSelection[i].saleNum == null || this.form.multipleSelection[i].saleNum == '') {
          this.$modal.msgError("请填写订单数量,操作失败");
          return false;
        } else if (this.form.multipleSelection[i].pricePricing == 0 || this.form.multipleSelection[i].pricePricing == '') {
          this.$modal.msgError("操作失败,有选择的数据没有配价格");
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
      if (!this.validateTableData()) {
        return;
      };
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        this.form.saleList.push(this.form.multipleSelection[i]);

      }
      this.$modal.msgSuccess("添加物料成功");
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection = [];
      this.openMaterial = false;

    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      this.$refs["form"].validate(valid => {
        this.disOrde = false;
        if (valid) {
          if (this.form.id != null) {
            if (this.billStatus === 2) {
              this.$modal.msgError("操作失败,该订单已生成拣货单");

              return;
            }``
            if (!this.validateTableData3()) {
              // this.disOrde = false;
              return;
            };
            updateOrder(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getList();
            });

          } else {
            if (!this.validateTableData2()) {
              // this.disOrde = false;
              return;
            }
            if( this.form.totalMoney == null || this.form.totalMoney ==''){
              this.form.totalMoney = 0
            }
            addOrder(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }
        }
      });
    },

    validateTableData111() {
      if(this.form.customerCode == null) {
            this.$modal.msgError("请选择企业");
              return false;
          }else if(this.form.arriveTime == null) {
            this.$modal.msgError("请选择到货时间");
              return false;
          }else if(this.form.orderType == null) {
            this.$modal.msgError("请选择销售订单类型");
              return false;
          }
          return true;
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
          if (this.form.saleList.length == 0) {
            this.$modal.msgError("请添加物料数据");
            return false;
          } else {
            for (let i = 0; i < this.form.saleList.length; i++) {
              if(this.form.orderType === 'xsxhzldd'){
                this.form.saleList[i].pricePricing = null;
              }
              if (this.form.saleList[i].saleNum == null || this.form.saleList[i].saleNum == '') {
                this.$modal.msgError("请填写订单数量,操作失败");
                return false;
              } else if (this.form.orderType !== 'xsxhzldd' && (this.form.saleList[i].pricePricing == 0 || this.form.saleList[i].pricePricing == '')) {
                //静态租赁,循环租赁需要判断价格
                this.$modal.msgError("操作失败,有选择的数据没有价格");
                return false;
              }else if (Number(this.form.saleList[i].demandNum )< Number(this.form.saleList[i].saleNum) ) {
                this.$modal.msgError("操作失败,订单数量大于需求单数量");
                return false;
              }
            }
          }
          let index = null;
          for (var i = 0; i < this.form.customerCode.length; i++) {
            if (this.form.customerCode[i] == ')') {
              index = i;
            }
          }
          this.form.customerCode = this.form.customerCode.slice(1, index);
          if(this.form.saleDemandCode!=''&&this.form.saleDemandCode!=null){
            let index1 = null;
          for (var j = 0; j < this.form.saleDemandCode.length; j++) {
            if (this.form.saleDemandCode[j] == ')') {
              index1 = j;
            }
          }
          this.form.saleDemandCode = this.form.saleDemandCode.slice(1, index1);
          }
          return true;
    },
    //修改时候的验证
    validateTableData3() {
        if (this.form.saleList.length == 0) {
          this.$modal.msgError("不能没有物料数据");
          return false;
        } else {
          for (var i = 0; i < this.form.saleList.length; i++) {
            if (this.form.saleList[i].saleNum == null || this.form.saleList[i].saleNum == '') {
              this.$modal.msgError("请填写订单数量,操作失败");
              return false;
            }
          }
        }
        let index = null;
        for (var i = 0; i < this.form.customerCode.length; i++) {
          if (this.form.customerCode[i] == ')') {
            index = i;
          }
        }
        this.form.customerCode = this.form.customerCode.slice(1, index);
        if(this.form.saleDemandCode!=''&&this.form.saleDemandCode!=null){
          let index1 = null;
          for (var j = 0; j < this.form.saleDemandCode.length; j++) {
            if (this.form.saleDemandCode[j] == ')') {
              index1 = j;
            }
          }
          this.form.saleDemandCode = this.form.saleDemandCode.slice(1, index1);
        }
        return true;
    },

    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.saleList.filter((v) => this.form.multipleSelection2.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("删除成功");
      this.form.saleList = newArr;
      this.loadingDetail = false;
      this.materialButten = false;
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      if (this.billStatus == 0) {
        const ids = [this.currentDataId];
        this.$modal.confirm('是否确认删除').then(function () {
          return delOrder(ids);
        }).then(() => {
          this.getList();
          this.$modal.msgSuccess("删除成功");
          this.cancel();
        }).catch(() => { });
      } else {
        this.$modal.msgError("操作失败,该订单已生成拣货单");
      }
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('sale/order/export', {
        ...this.queryParams
      }, `order${new Date().getTime()}.xlsx`)
    },
    //查询新增页面添加物料模板按钮表格中的数据
    handleQueryGroupTemplate(){
      this.loadingTable4 = true;
      selectAllByTemplateCode(this.queryParamsGroupTemplate).then(response =>{
        this.groupTemplateList = response.rows;
        this.totalGroupTemplate = response.total;
        this.loadingTable4 = false;
      });
    },
    /**新增页面添加物料模板按钮表格确定按钮 */
    submitFormGroupTemplate(){
      if(!this.validateTableDataTow()){
        return;
      }
      if(!this.validateTableDatafo()){
        return;
      }
      else{
        selectMaterialTemplate(this.form).then(response => {
          this.form.saleList = response.data
          for(let k = 0;k<response.data.length;k++){
          this.$set(this.form.saleList[k], 'demandNum',  response.data[k].materialNum)
          }
          this.$set(this.form, 'packingMaterialAssemblyCode', this.form.multipleSelection3[0].templateCode )
          this.openGroupTemplate = false;
          this.materialButten =  true;
        });
        // this.$modal.msgSuccess("添加物料成功");
      }

    },
    //resetQueryGroupTemplate 重置新增表格按钮操作
    resetQueryGroupTemplate(){
      this.queryParamsGroupTemplate.templateTitle = "";
      this.handleQueryGroupTemplate();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },

    validateTableDataTow(){
      if(this.form.multipleSelection3 == 0){
        this.$modal.msgError("请选择物料模板数据,操作失败");
        return false;
      }
      else{
        for(var i=0; i<this.form.multipleSelection3.length;  i++){
          if(typeof(this.form.multipleSelection3[i].ploidy) == 'undefined'){
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      return true;
    },

    validateTableDatafo(){
      if(this.form.multipleSelection3.length > 1){
        this.$modal.msgError("只能选择一个物料模板,请重新选择");
        return false;
      }
      return true;
    },








    /**
     * 释放冲突单据号
     * @param releaseBusiBillCode 要释放的单据号
     */
    releaseClash(releaseBusiBillCode) {
      //验证单据冲突
      let releaseCode = releaseBusiBillCode==null?this.currBusiBillCode:releaseBusiBillCode;
      if(releaseCode===null || releaseCode==='' || releaseCode===undefined || this.clashedBusiBillCode === releaseCode){
        return ;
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
    async verifyClashMth(busiBillCode){
      let verifyFlag = false
      if(busiBillCode===null || busiBillCode==='' || busiBillCode===undefined){
        return verifyFlag;
      }
      //验证单据冲突
      this.currBusiBillCode = busiBillCode
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode : busiBillCode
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
