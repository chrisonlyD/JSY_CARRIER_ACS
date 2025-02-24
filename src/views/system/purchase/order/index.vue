<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="订单状态" prop="orderStatus">
        <el-select  style="width: 100px"
          v-model="queryParams.orderStatus"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_order_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="成品/样品" prop="ypOrCp" >
        <el-select style="width: 100px"
          v-model="queryParams.ypOrCp"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_order_yporcp"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购类型" prop="purchaseType" >
        <el-select style="width: 100px"
          v-model="queryParams.purchaseType"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_order_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="申请单号" prop="purchaseApplyCode" label-width="80px">
        <el-input style="width: 170px;"
          v-model="queryParams.purchaseApplyCode"
          placeholder="请输入申请单号"
          clearable
        />
      </el-form-item>

      <el-form-item label="采购订单号" prop="purchaseOrderCode" label-width="80px">
        <el-input style="width: 170px;"
          v-model="queryParams.purchaseOrderCode"
          placeholder="请输入采购订单单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>

      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 210px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['purchase:order:export']"
          disabled
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="orderList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" />
<!--      <el-table-column label="采购申请单号" align="center" prop="purchaseorderCode" />-->
      <el-table-column label="采购申请单号" align="center" prop="purchaseApplyCode" width="200">
<!--        <template slot-scope="scope">-->
<!--          <a href="javascript:void(0);" @click="ApplyhandleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.purchaseApplyCode }}</a>-->
<!--        </template>-->
      </el-table-column>
      <el-table-column label="采购订单NO" align="center" prop="purchaseOrderCode" width="200">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"   style="font-style:italic;text-decoration:underline;">{{ scope.row.purchaseOrderCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="样品/成品" align="center" prop="ypOrCp" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_order_yporcp" :value="scope.row.ypOrCp"/>
        </template>
      </el-table-column>

      <el-table-column label="采购类型" align="center" prop="purchaseType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_order_type" :value="scope.row.purchaseType"/>
        </template>
      </el-table-column>
      <el-table-column label="申请部门" align="center" prop="deptName" />
      <el-table-column label="供应商NO&名称" align="center" prop="customerCodeAndeName" width="140px" show-overflow-tooltip/>
<!--      <el-table-column label="供应商名称" align="center" prop="tbCustomer.customerName" />-->
      <el-table-column label="到货时间" align="center" prop="arriveTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arriveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单状态" align="center" prop="orderStatus" width="130px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_order_status" :value="scope.row.orderStatus"/>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-------------------------------------------- 添加或修改采购订单对话框----------------------------------------------------------------->
    <el-dialog center :title="title" :visible.sync="open"  width="65%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>

      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm"  :loading ="disOrde">生成采购订单</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitUpdate"  :loading ="disUpdate"  v-hasPermi="['purchase:order:edit']" >{{ editTxt }}</el-button> 
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open=false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
        <el-form-item label="采购订单号" prop="purchaseOrderCode" label-width="120px">
          <el-input v-model="form.purchaseOrderCode" placeholder="请输入采购订单号" style="width:100%" disabled/>
        </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购申请单号" prop="purchaseApplyCode" label-width="120px" >
              <el-select v-model="form.purchaseApplyCode"  @click.native="releaseBusiBillCode = form.purchaseApplyCode" :disabled="dis" placeholder="请选择采购申请单号" style="width:100%" filterable @change="handleSelectionChangeApplyCode">
                <el-option
                  v-for="(item,index) in purchaseApplyCodeList"
                  :label="item"
                  :key="item"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="到货时间" prop="arriveTime" label-width="120px" >
              <el-date-picker clearable
                              :disabled="dis"
                              v-model="form.arriveTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              style="width:100%"
                              placeholder="请选择到货时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请部门" prop="orderDept"  label-width="120px" >
              <el-cascader v-model="form.orderDept"
                           :disabled="dis"
                           style="width:100%"
                           placeholder="请选择申请部门"
                           :options="deptList"
                           :show-all-levels="false"
                           :props="{value: 'id' , label: 'deptName'}"
                           filterable ></el-cascader>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="成品/样品" prop="ypOrCp" label-width="120px" >
              <el-select v-model="form.ypOrCp" placeholder="成品/样品" clearable  style="width:100%" :disabled="dis">
                <el-option
                  v-for="dict in dict.type.tb_purchase_order_yporcp"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购类型" prop="purchaseType" label-width="120px" >
              <el-select  style="width:100%"
                         :disabled="dis"
                         v-model="form.purchaseType"
                         placeholder="请选择采购类型"
                         clearable
              >
                <el-option
                  v-for="dict in dict.type.tb_purchase_order_type"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
          <el-form-item label="申请人" prop="createBy" label-width="120px">
            <el-input v-model="form.createBy"   style="width:100%" disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="orderDesc" label-width="120px">
              <el-input v-model="form.orderDesc" type="text" placeholder="请输入内容" :disabled="dis"   style="width:100%"/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-table  border :data="form.saleList" highlight-current-row :key="tableKey"  v-loading="loadingTable" :show-summary="summaryFlag" :summary-method="getSummaries" @selection-change="handMaterial2" height="300">
              <el-table-column label="物料NO" align="center" key="ematrialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="100px"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="200px"/>
              <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" min-width="100px"/>
<!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
<!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="申请数量" align="center" key="applyNum" prop="applyNum"  :show-overflow-tooltip="true" min-width="60px" >
              </el-table-column>
              <el-table-column label="采购数量" align="center" key="purchaseNum" prop="purchaseNum"  :show-overflow-tooltip="true" min-width="60px" />
              <el-table-column label="单价" align="center" key="purchasePrice" prop="purchasePrice" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="总价" align="center" key="subtotalMoney" prop="subtotalMoney" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="供应商" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" min-width="100px">
                <template slot-scope="scope">
                  <a href="javascript:void(0);" @click="handleAddCustomer(scope.$index, scope.row)" style="font-style:normal;text-decoration:underline;" :style="isClick? '':'pointer-events:none;text-decoration:none;'" >
                    {{(scope.row.customerName=='' || scope.row.customerName==null)?"请选择供应商": scope.row.customerName}}
                  </a>
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" key="purchaseDesc" prop="purchaseDesc"   width="80px">
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.purchaseDesc" type="text" size="small"  placeholder="备注"  :show-overflow-tooltip="true" required :disabled="disabled" />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>




<!------------------------------------------------------------选择供应商出框------------------------------------------------------------------------------->
    <el-dialog center :title="titleCustomer" :visible.sync="openCustomer"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelMaterial" @submit.native.prevent>
      <template>
        <div class="app-container">
          <el-form :model="queryParamsCustomer" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item>
              <el-button type="primary" size="mini" @click="submitFormCustomer" icon="el-icon-circle-check">确 定 &nbsp;&nbsp;&nbsp;</el-button>
            </el-form-item>
            <el-form-item label="客户名称/NO" prop="customerName" label-width="120px" >
              <el-input
                v-model="queryParamsCustomer.customerCode"
                placeholder="客户NO/名称"
                clearable
                @keyup.enter.native="handleQueryCustomer"
                @input="onInput()"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryCustomer">查询</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQueryCustomer">重置</el-button>
            </el-form-item>
            <el-form-item label="总申请数量" prop="currentPurchaseNum" label-width="120px">
              <el-input v-model="this.currentPurchaseNum"  style="width: 120px" @input="onInput()" disabled/>
            </el-form-item>
          </el-form>

          <el-table v-loading="loadingCustomer" border :data="customerList" height="500" :key="tableKey2" @selection-change="handCustomer">
            <el-table-column type="selection" width="55" align="center" />
            <!--      <el-table-column label="ID" align="center" prop="id" />-->
            <el-table-column label="序号" align="center" type="index" />
            <!--      <el-table-column label="客户类型" align="center" prop="customerType" />-->

<!--            <el-table-column label="客户类型" align="center" prop="customerType"  >-->
<!--              <template slot-scope="scope">-->
<!--                <dict-tag :options="dict.type.busi_customer_type" :value="scope.row.customerType"/>-->
<!--              </template>-->
<!--            </el-table-column>-->
            <el-table-column label="供应商No" align="center" prop="customerCode" />
            <el-table-column label="供应商名称" align="center" prop="customerName" />
            <el-table-column label="单价" align="center" prop="pricePricing" >
              <template slot-scope="scope">
                <el-input   v-model="scope.row.pricePricing" type="text" size="small"  placeholder="单价"  @input="onInput()" maxLength = '10'
                            oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''"   />
              </template>
              </el-table-column>
            <el-table-column label="采购数量" align="center"  prop="purchaseNum"  :show-overflow-tooltip="true" min-width="60px">
              <template slot-scope="scope">
                <el-input   v-model="scope.row.purchaseNum" type="text" size="small"  placeholder="采购数量"  @input="onInput()" maxLength = '10'
                            oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''"   />
              </template>
            </el-table-column>
<!--            <el-table-column label="供应商描述" align="center" prop="customerDesc" />-->
          </el-table>
          <pagination
      v-show="total1111>0"
      :total="total1111"
      :page.sync="queryParams1111.pageNum"
      :limit.sync="queryParams1111.pageSize"
      @pagination="getpage"
    />

        </div>
      </template>


    </el-dialog>
  </div>
</template>

<script>
import {
  listOrder,
  listOrder3,
  getOrder,
  delOrder,
  addOrder,
  updateOrder,
  getPurchaseOrderCode,
  getOrderDetail,
} from '@/api/system/purchase/order'
import {
  listApply,
  listApply2,
  getApply,
  getApply2,
  delApply,
  addApply,
  updateApply,
  SelectionChangeMaterial,
  getPurchaseCodeAndName,
} from '@/api/system/purchase/apply'
import { listDept, getDept, delDept, addDept, updateDept, listDeptExcludeChild } from "@/api/system/dept";
import { listCustomer2, getCustomer, delCustomer, addCustomer, updateCustomer,listCustomer1 } from "@/api/system/customer";
import { getCustomerPrice,listCustomerAndPrice} from "@/api/system/price";
import { delDemand, getDemandCodeAndName } from '@/api/system/sale/demand';
import { getCustomerCodeSelect } from '@/api/system/customerMaterial';
import { listPrice } from '@/api/system/price'
import { listUser } from '@/api/system/user'
import { addHistory } from '@/api/system/logistics/warehousing/labelHistory'
import { getLodop } from '@/api/system/LodopFuncs'
import {updateOrderDetail} from "@/api/system/purchase/order";
import QRCode from 'qrcodejs2'
import $ from 'jquery'
import {releaseClash, verifyClash} from "../../../../api/system/utils/utilsController";
export default {
  name: "Applyaudit",
  dicts: ['tb_purchase_order_status','tb_purchase_order_yporcp','tb_purchase_order_type','sys_normal_disable','busi_customer_type'],
  data() {
    return {
      redisClashKey: 'logistics_outbound_purchaseorder',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      editTxt : '修改',
      disabled:false,
      currentPurchaseNum:null,
      temporaryRecord:[],
      customermultipleSelection:[],
      stomerCode1:null,
      dis:false,
      disOrde: false,
      disUpdate: false,
      currentDataId:null,
      summaryFlag:true,
      deleteFlag:false,
      addFlag:false,
      showFlag: false,
      isClick:true,
      total1111:0,
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩层
      loadingTable:true,
      loadingCustomer:true,
      // 表格树数据
      deptList: [],
      pagelist:[],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple2: true,
      // 显示搜索条件
      showSearch: true,
      tableKey: 0,
      tableKey2: 0,
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial:0,
      // 采购订单表格数据
      orderList: [],
      customerList: [],
      //部门数据
      orderDeptList:[],
      //点击选择供应商的物料行号
      mRowIndex: null,

      // 是否显示新增页面选择供应商弹出层
      openCustomer  :false,
      // 弹出层标题
      title: "",
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 新增页面添加物料弹出层标题
      titleCustomer: "",
      // 是否显示弹出层
      open: false,
      // 日期范围
      dateRange: [],

      updateRow: null,

      // 查询参数
      // 查询参数
      purchaseApplyCodeList:[],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        orderStatus:null,
        purchaseOrderCode: null,
        purchaseApplyCode: null,
        ypOrCp: null,
        purchaseType: null,
        orderDept: null,
        arriveTime: null,
        billStatus: null,
        status: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      queryParams1111: {
        pageNum: 1,
        pageSize: 10,
        customerType: 'gys',
      },
      //查询价格参数
      queryParamsCustomerPrice: {
        pageNum: 1,
        pageSize: 10,
        priceType:'mr',
        customerCode:null,
        materialCode:null,
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode:{
        pageNum: 1,
        pageSize: 10,
        materialCode:null,
        materialName:null,
        customerType: null,
        // 开始与结束日期的值
        // dateRange: [],
      },
      queryParamsCustomer:{
        pageNum: 1,
        pageSize: 10,
        // materialCode:null,
        customerCode:null,
        customerType: "gys",
        priceType: "mr",
      },
      // 表单参数
      form: {
      },
      // 表单校验
      rules: {
        purchaseType: [
          { required: true, message: "请选择采购类型", trigger: "blur" }
        ],
        arriveTime: [
          { required: true, message: "请选择到货时间", trigger: "blur" }
        ],
        orderDept: [
          { required: true, message: "请选择申请部门", trigger: "blur" }
        ],
        ypOrCp: [
          { required: true, message: "请选择成品/样品", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.editTxt = "修改";
    this.getDeptList();
    this.getList();
  },
  destroyed() {
    //释放单据号
    this.releaseClash();
  },
  methods: {
    //打印按钮
    btnClickPrint(){
      this.btnClickPrintOrder();
    },
    //批量打印
    btnClickPrintOrder(){
      const LODOP = getLodop();
      if (LODOP) {
        //打印初始化，
        LODOP.PRINT_INIT("");
        //预览比例，工具栏，直接打印，宽度，高度
        LODOP.SET_PRINT_PAGESIZE(1, "70mm", "60mm", "");                //纸张类型（方向、宽、高、名称）
        LODOP.SET_PRINT_MODE("POS_BASEON_PAPER", true);                 //从纸张边开始计算
        LODOP.SET_SHOW_MODE("NP_NO_RESULT", true);                      //兼容谷歌浏览器
        LODOP.SET_PREVIEW_WINDOW(1, 0, 0, 400, 400, "标签打印");        //设置预览窗口（预览比例，工具栏，直接打印，宽度，高度）
        // LODOP.NEWPAGEA();

          var table = "<table class=\"header\" cellspacing=\"0\" cellpadding=\"2\" border=\"1\" style=\"width:100%;text-align:left;font-family:'宋体';font-weight: bold\">";
          table += "<tr><td colspan='4\' style=\"text-align:center;\">采购订单详情</td></tr>";
          table += "<tr><td style=\"width:150px\">采购订单:</td><td style=\"width:150px\">"+this.form.purchaseOrderCode +"</td><td style=\"width:150px\" >采购申请单号：</td><td style=\"width:150px\">"+this.form.purchaseApplyCode  +"</td></tr>";
          table += "<tr><td>到货时间:</td><td>"+this.form.arriveTime +"</td><td>申请部门:</td><td>"+this.form.orderDept   +"</td></tr>";
          table += "<tr><td>成品/样品:</td><td>"+this.form.ypOrCp  +"</td><td>采购类型:</td><td>"+this.form.purchaseType +"</td></tr>";
          table += "<tr><td>申请人:</td><td>"+this.form.createBy    +"</td><td>订单备注:</td><td>"+this.form.orderDesc      +"</td></tr>";
          table += "<tr><td>包装数量:</td><td>"+this.form.materialNum+this.form.materialUnit+"</td><td>客户编码:</td><td>"+this.form.customerCode   +"</td></tr>";
          table += "</table>";
          LODOP.ADD_PRINT_HTM(30, 40, 450, 280, table);
        LODOP.PREVIEW();
      }
    },
    onInput() {
      this.$forceUpdate();
    },
    getDeptNameById(deptId){
      for(var i=0;i<this.orderDeptList.length;i++){
        let deptId_ = this.orderDeptList[i].id;
        if((deptId+"") == (deptId_+"")){
          return this.orderDeptList[i].deptName;
        }
      }
      return "";
    },
    /** 查询部门列表 */
    getDeptList() {
      this.loading = true;
      listDept(this.queryParams).then(response => {
        this.orderDeptList = response.data
        this.deptList = this.handleTree(response.data, "id");
        this.loading = false;
      });
    },
    /** 查询采购申请单列表 */
    getList() {
      this.loading = true;
      let dept = this.queryParams.applyDept;
      if(dept != null){
        this.queryParams.applyDept = dept.join(",")
      }
      listOrder(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.orderList = response.rows;
        for(var i=0;i<this.orderList.length;i++){
          this.orderList[i].customerCodeAndeName = this.orderList[i].tbCustomer.customerCode + "(" + this.orderList[i].tbCustomer.customerName + ")";
          let applyDept = this.orderList[i].applyDept
          if(applyDept != null){
            let deptArr = applyDept.split(",");
            let deptId = deptArr[deptArr.length-1];
            let deptName = this.getDeptNameById(deptId);
            this.orderList[i].deptName = deptName;
          }else{
            this.orderList[i].deptName = "";
          }
        }

        this.total = response.total;
        this.$forceUpdate();
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.editTxt = "修改";
      //释放单据号
      this.releaseClash();
      this.purchaseApplyCodeList = [];
    },
    cancelMaterial() {
      this.queryParamsMaterialCode.materialName = "";
    },
    cancelCustomer() {
      this.openCustomer = false;
      this.queryParamsCustomer.customerCode = "";
    },
    handMaterial2() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        purchaseOrderCode: null,
        purchaseApplyCode: null,
        ypOrCp: null,
        purchaseType: null,
        applyDept: null,
        applyDept1: null,
        customerCode:null,
        customerName:null,
        arriveTime: null,
        orerStatus: null,
        orderDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection:[],
        multipleSelection2:[],
        // 采购订单表格添加过后所选中的数据
        saleList: [],
      };
      this.resetForm("form");
    },
    //通过customerCode查询表格数据
    async handleSelectionChangeApplyCode(item){
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(item);
      //
      if(!verifyFlag){
        //清空表格数据
        this.form.saleList = []
        //禁止选择
        this.currBusiBillCode = null;
        this.form.purchaseApplyCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      const code = item;
      getApply2(code).then(response => {
        let intArr = [];
        if (response.data.applyDept != null) {
          let arr = response.data.applyDept.split(",");
          for (var t = 0; t < arr.length; t++) {
            intArr.push(parseInt(arr[t]))
          }
        }
        this.$set(this.form, "orderDept", intArr);
        this.$forceUpdate();
        this.form.ypOrCp = response.data.ypOrCp;
        this.form.purchaseType = response.data.purchaseType;
        this.form.arriveTime = response.data.arriveTime;
        this.form.saleList = response.data.tbPurchaseApplyDetails;
        this.loadingTable = false;
        this.tableKey = Math.random();
      });
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 选择供应商弹窗查询按钮操作 */
    handleQueryCustomer() {
      this.loadingCustomer = true;
      this.queryParams.pageNum = 1;
      this.getCustomerAndPriceList();
      this.$forceUpdate();
      this.tableKey2 = Math.random();
    },
    /** 查询客户和价格列表 */
    getCustomerAndPriceList() {
      this.pagelist=[];
      listCustomerAndPrice(this.queryParamsCustomer).then(response => {
        if(response.data.length === 0){
          listCustomer1(this.queryParams1111).then(r => {
            this.customerList = r.rows;
            this.total1111 = r.total;
         });

        }else{

        this.customerList = response.data;
        if (this.customerList !=null){
          for (let i = 0; i < this.customerList.length; i++) {
            for (let j = 0; j < this.temporaryRecord.length; j++) {
              if (this.customerList[i].customerCode === this.temporaryRecord[j].customerCode){
                let a = this.temporaryRecord[j].purchaseNum ;
                this.$set(this.customerList[i], "purchaseNum", a);
              }
            }
          }
        }
        this.total1111 =  this.customerList.length;

          this.$forceUpdate();
          this.tableKey2 = Math.random();
        }
      });

      this.$forceUpdate();
      this.tableKey2 = Math.random();
      this.loadingCustomer = false;
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 重置新增表格按钮操作 */
    resetQueryCustomer() {
      this.queryParamsCustomer.customerCode = "";
      this.queryParamsCustomer.customerName = "";
      // this.queryParamsCustomer.customerType = "";
      this.getCustomerAndPriceList();
      this.$forceUpdate();
      this.tableKey2 = Math.random();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.disabled = false;
      this.dis = false;
      this.deleteFlag = false;
      this.addFlag = true;
      this.showFlag = false;
      this.isClick = true;
      this.reset();
      this.form.saleList.customerName="请选择供应商";
      this.open = true;
      this.loadingTable = false;
      this.title = "创建采购订单";
      listApply2().then(response => {
        this.purchaseApplyCodeList=[];
        for(let i = 0; i<response.data.length; i++){
          this.purchaseApplyCodeList.push(response.data[i].purchaseApplyCode);
        }
      });
      this.form.purchaseOrderCode = '自动生成';
      // getPurchaseOrderCode().then(response => {
      //   this.form.purchaseOrderCode = response.data.purchaseOrderCode;
      //   this.form.createBy = response.data.createBy;
      // });
    },
    /** 修改按钮操作 */
    async handleUpdate(row) {
      
      this.disabled = true;
      this.dis = true;
      this.deleteFlag = true;
      this.addFlag = false;
      this.showFlag = false;
      this.isClick=false,
      this.reset();
      //////////////释放上一个单据 Start//////////////////
      await this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(row.purchaseOrderCode);
      //
      if(!verifyFlag){
        //禁止选择
        this.currBusiBillCode = null;
        return ;
      }
      //////////////释放上一个单据 End//////////////////
      this.open = true;
      this.loadingTable = true;
      this.title = "采购订单详情";
      const id = row.id || this.ids
      let ordercode = row.purchaseOrderCode
      this.currentDataId = id;
      
      this.updateRow = row;


      getOrder(this.currentDataId).then(response => {
        
        this.form = response.data;
        if ((this.form.orderStatus =="bh") || (this.form.orderStatus =="dsh") ){
          this.deleteFlag = true;
         
        }
        if((this.form.orderStatus =="bh") || (this.form.orderStatus =="dsh") ||  (this.form.orderStatus =="shtg")){
          this.showFlag = true;
        }

        let intArr=[];
        if(response.data.applyDept!=null){
          let arr = response.data.applyDept.split(",");
          for(var t=0;t<arr.length;t++){
            intArr.push(parseInt(arr[t]))
          }
        }
        this.form.orderDept = intArr;
        this.$forceUpdate();
        getOrderDetail(ordercode).then(response => {
          
          this.form.saleList = response.data;
          this.form.saleList.forEach((item,index)=>{
            this.form.saleList[index].customerName=row.tbCustomer.customerName;
          })
          this.loadingTable = false;
        });
        this.$forceUpdate();
        this.tableKey2 = Math.random();
      });
    },

    submitUpdate(){
      if(this.editTxt==='保存修改'){
        this.disUpdate = true;
        let pramUpdateLits = [];
        for(let i = 0;i<this.form.saleList.length;i++){
          let entity = {
                "purchaseApplyCode": this.form.purchaseApplyCode,
                "purchaseOrderCode": this.form.purchaseOrderCode,
                "applyDept": this.form.applyDept,
                "purchaseType": this.form.purchaseType,
                "ypOrCp": this.form.ypOrCp,
                "arriveTime": this.form.arriveTime,
                "materialCode": this.form.saleList[i].materialCode,
                "applyNum": this.form.saleList[i].applyNum,
                "purchaseNum": this.form.saleList[i].purchaseNum,
                "purchasePrice": this.form.saleList[i].purchasePrice,
                "subtotalMoney": this.form.saleList[i].subtotalMoney,
                "customerCode": this.form.saleList[i].customerCode,
                "purchaseDesc": this.form.saleList[i].purchaseDesc,
                "orderDesc": this.form.orderDesc,
              }
          pramUpdateLits.push(entity);
        }
        updateOrderDetail(pramUpdateLits).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.disUpdate = false;
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
              this.disUpdate = false;
            });
            
      }

      this.dis = false;
      this.isClick = true;
      this.editTxt = "保存修改";
      this.disabled = false;
      this.deleteFlag = false;
      this.addFlag = false;
      this.showFlag = true;
      this.loadingTable = false;
      this.title = "采购订单详情";

    },


    //新增页面选择供应商操作按钮
    handleAddCustomer(index, row) {
      //取出当前点击物料的所有记录，并加入到temporaryRecord素组中
      let code = row.materialCode;
      this.currentPurchaseNum = null;
      this.temporaryRecord = [];
      this.customermultipleSelection = [];
      this.currentPurchaseNum = row.applyNum;
      for (let i = 0; i < this.form.saleList.length; i++) {
       if (this.form.saleList[i].materialCode == code){
         let oldRow = this.form.saleList[i];
         oldRow.purchaseNum = null;
         let s = Object.assign({},oldRow);
         this.temporaryRecord.push(s);
       }
      };
      //先清空价格，然后根据物料code去查询有定价的供应商
      // row.purchasePrice = null;
      // row.subtotalMoney = null;
      this.$forceUpdate();
      this.mRowIndex = index;
      this.openCustomer = true;
      this.titleCustomer = "选择供应商";
      this.queryParamsCustomer.materialCode = row.materialCode;
      this.getCustomerAndPriceList();
      this.$forceUpdate();
      this.tableKey2 = Math.random();
    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      // if(!this.validateTableDataTop()){
      //   return;
      // }
      if(!this.validateTableData()){
        this.disOrde = false;
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            if (this.form.orderDept!=null){
              let ttt = this.form.orderDept+'';
              this.form.orderDept = ttt;
            }
            updateOrder(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          } else {
            if (this.form.orderDept!=null){
              let ttt = this.form.orderDept+'';
              this.form.orderDept = ttt;
            }

            addOrder(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }
        }else{
          this.disOrde = false;
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function() {
        return delOrder(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.cancel();
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('purchase/order/export', {
        ...this.queryParams
      }, `order_${new Date().getTime()}.xlsx`)
    },

    validateTableDataTop(){
      if(!this.form.purchaseType) {
        this.$modal.msgError("请选择采购类型");
        return false;
      }else if(!this.form.arriveTime) {
        this.$modal.msgError("请选择到货时间");
        return false;
      }
      else if(!this.form.orderDept) {
        this.$modal.msgError("请输入申请部门");
        return false;
      }
      else if(!this.form.ypOrCp){
        this.$modal.msgError("请选择成品/样品");
        return false;
      }
      else if(!this.form.arriveTime){
        this.$modal.msgError("请选择选择到达时间");
        return false;
      }else if(!this.form.saleList.length){
        this.$modal.msgError("请先添加物料");
        return false;
      }
      return true;
    },
    validateTableData(){
      if(this.form.saleList.length == 0){
        this.$modal.msgError("操作失败！请先选择采购申请单号");
        return false;
      }else{
        for(var i=0; i<this.form.saleList.length;  i++){
          if(typeof(this.form.saleList[i].purchasePrice) == 'undefined'){
            this.$modal.msgError("请选择供应商");
            return false;
          }
        }
      }
      return true;
    },
    /** 选择供应商界面确定按钮 */
    submitFormCustomer() {
      if(!this.validateTableCustomer()){
        return;
      }
      let rowIndex = this.mRowIndex;
      let oldRow = this.form.saleList[rowIndex];
      let s0 = Object.assign({},oldRow);
      for (let i = 0; i < this.temporaryRecord.length ; i++) {
        this.form.saleList.splice(this.form.saleList.findIndex(item => item.materialCode === this.temporaryRecord[0].materialCode), 1)
      }
      for (let i = 0; i < this.customermultipleSelection.length; i++) {
        let s = Object.assign({},s0);
        s.purchaseNum = this.customermultipleSelection[i].purchaseNum;
        s.purchasePrice = this.customermultipleSelection[i].pricePricing;
        s.subtotalMoney = parseInt(this.customermultipleSelection[i].purchaseNum) * (this.customermultipleSelection[i].pricePricing - 0);
        s.customerCode = this.customermultipleSelection[i].customerCode;
        s.customerName = this.customermultipleSelection[i].customerName;
        this.form.saleList.push(s);
        this.tableKey = Math.random();
      }

      // this.form.saleList.splice(this.mRowIndex,1);
      this.resetQueryCustomer();
      this.tableKey = Math.random();
      this.queryParamsMaterialCode.materialName = "";
      this.openCustomer= false;
    },
    validateTableCustomer(){
      if(this.customermultipleSelection.length == 0){
        this.$modal.msgError("操作失败！未选取供应商");
        return false;
      }else if(this.customermultipleSelection.length > 0){
        let a = this.currentPurchaseNum;
        let b = 0;
        let d = 0;
        for (let i = 0; i < this.customermultipleSelection.length; i++) {
          let c = parseInt(this.customermultipleSelection[i].purchaseNum);
          b = b+c;
          if (!c || c ==null || c== 0 ){
            d = 1;
          }
        }
        if (b>a){
          this.$modal.msgError("操作失败!采购数量总和大于当前物料申请数量");
          return false;
        }else if (d==1){
          this.$modal.msgError("操作失败!有勾选的供应商采购数量为空或为0");
          return false;
        }
        else {
          return true;
        }

      }else{
        return true;
      }

    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handCustomer(val) {
      this.customermultipleSelection = val;
    },
    getSummaries(param){
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = '';
          return;
        }else if(index === 1){
          sums[index] = '';
          return;
        }else if(index === 2){
          sums[index] = '';
          return;
        }else if(index === 3){
          sums[index] = '';
          return;
        }else if(index === 4){
          sums[index] = '';
          return;
        }else if(index === 5){
          sums[index] = '总价';
          return;
        }else if(index === 7){
          sums[index] = '';
          return;
        }
        else if(index === 8){
          sums[index] = '';
          return;
        }
        else if(index === 9){
          sums[index] = '';
          return;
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
          sums[index]= Math.round(sums[index]*100)/100;
          this.form.totalMoney = sums[index]
          sums[index] += ' 元';
        }
      });
      return sums;
    },
    /** 记录分页之前的数据 */
    getpage(){
      if(this.pagelist.length===0){
        this.pagelist=this.customerList
      }else {
          this.customerList.forEach(item=>{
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
      listCustomer1(this.queryParams1111).then(response => {
        this.customerList = response.rows;
        this.total1111 = response.total;
        for(let c =0 ;c<this.customerList.length;c++){
          for(let d =0 ;d<this.pagelist.length;d++){
                   if(this.customerList[c].id===this.pagelist[d].id){
                      this.customerList[c]=this.pagelist[d]
                   }
            }
        }
      });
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
