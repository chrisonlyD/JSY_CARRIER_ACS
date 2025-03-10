<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="60px">
      <el-form-item label="过账凭证" prop="stockMoveCode" >
        <el-input
          v-model="queryParams.stockMoveCode"
          placeholder="转移过账NO"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 150px"
        />
      </el-form-item>
      <el-form-item label="发货方" prop="srcLocation" >
        <el-input
          v-model="queryParams.srcLocation"
          placeholder="包材商NO/名称"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 150px"
        />
      </el-form-item>
      <el-form-item label="收货方" prop="targetLocation" >
        <el-input
          v-model="queryParams.targetLocation"
          placeholder="今世缘产线NO/名称"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 150px"
        />
      </el-form-item>
      <el-form-item label="物料名称" prop="materialCode" >
        <el-input
          v-model="queryParams.materialCode"
          placeholder="物料NO/名称"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 150px"
        />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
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
        >新增转移过账单</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="moveList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center"   :show-overflow-tooltip="true"/> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="过账凭证" align="center" prop="stockMoveCode"  :show-overflow-tooltip="true" width="200">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.stockMoveCode }}</a>
        </template>
        </el-table-column>
      <el-table-column label="原始库位" align="center" prop="srcLocation"  :show-overflow-tooltip="true" width="100"/>
      <el-table-column label="原始库位Cn" align="center" prop="srcLocationCn"  :show-overflow-tooltip="true" width="90"/>
      <el-table-column label="收货库位" align="center" prop="targetLocation"  :show-overflow-tooltip="true" width="100"/>
      <el-table-column label="收货库位Cn" align="center" prop="targetLocationCn"  :show-overflow-tooltip="true" width="90"/>
      <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" width="150" :show-overflow-tooltip="true" />
      <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" width="200" :show-overflow-tooltip="true" />
      <el-table-column label="包材物料编码" align="center" prop="materialCode1" :show-overflow-tooltip="true" min-width="100px"/>
      <el-table-column label="包材物料名称" align="center" prop="materialName1" :show-overflow-tooltip="true"  min-width="200px"/>
<!--      <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" width="150" :show-overflow-tooltip="true" />-->
      <el-table-column label="到货数量" align="center" key="moveNum" prop="moveNum" width="100" :show-overflow-tooltip="true" />
      <el-table-column label="到货时间" align="center" prop="moveTime" width="100"  :show-overflow-tooltip="true" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.moveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="制单人" align="center" prop="createBy"  :show-overflow-tooltip="true" width="100"/>
      <el-table-column label="制单时间" align="center" prop="createTime"  :show-overflow-tooltip="true" width="130">
<!--        <template slot-scope="scope">-->
<!--          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>-->
<!--        </template>-->
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改移库表对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading="billLoading">生成过账单</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="移库单NO" prop="stockMoveCode" label-width="120px">
              <el-input v-model="form.stockMoveCode" disabled style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人 " prop="createBy" label-width="120px">
              <el-input v-model="form.createBy" disabled style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材商" prop="customerCode" label-width="120px">
              <el-select v-model="form.customerCode" clearable placeholder="请选择包材商" filterable style="width:220px"  :disabled="disabled" @change="getmultiple3">
                <el-option v-for="(item,index) in customerList" :label="item.customerCode" :key="item.customerCode" :value="item.customerCode"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="酒企 " prop="customerCode1" label-width="120px" >
              <el-select v-model="form.customerCode1" clearable placeholder="请选择酒企" filterable style="width:220px" @change="getmultiple3"  :disabled="disabled">
                <el-option v-for="(item) in customerList1" :label="item.customerCode" :key="item.customerCode" :value="item.customerCode"></el-option>
              </el-select>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="移库日期" prop="moveTime" label-width="120px">
              <el-date-picker clearable v-model="form.moveTime" type="date" value-format="yyyy-MM-dd" :disabled="disabled"
                placeholder="请选择移库日期" style="width:220px">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述" prop="remark" label-width="120px">
              <el-input v-model="form.remark" placeholder="请输入内容" resize="none" style="width: 220px" :disabled="disabled"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyCode"   disabled style="width:220px" placeholder="该单未选择选组件创建"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材物料编码" prop="materialCode1" label-width="120px">
              <el-input v-model="form.materialCode1" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材物料名称" prop="materialName1" label-width="120px" >
              <el-input v-model="form.materialName1" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-row style="margin-bottom: 10px;">
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini" v-if="addFlag"
              @click="handleAddMaterial"  :disabled="multiple3">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()" v-if="addFlag"
              :disabled="multiple1">删除物料</el-button>
              <el-button  type="primary" v-if="addFlagIsShow1" icon="el-icon-circle-plus-outline" size="mini" @click="AddGroupTemplate" :disabled="materialButten">添加组件</el-button>
          </el-col>
      </el-row>
        </el-row>
        <el-table border :data="form.moveList1" v-loading="loadingDetail" height="300" @selection-change="handMaterial" >
          <el-table-column type="selection" label="序号" width="50" align="center" fixed="left"/>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true"/>
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
            <el-table-column label="原始库位库存" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true" v-if="addFlag" min-width="150px">
          </el-table-column>
          <el-table-column label="到货数量" align="center" key="moveNum" prop="moveNum" :show-overflow-tooltip="true"  min-width="100px">
            <template slot-scope="scope">
              <el-input v-model="scope.row.moveNum" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')" :disabled="disabled"
                placeholder="请输入整数" maxLength = '10' required />
            </template>
          </el-table-column>
          <el-table-column label="原始库位" align="center" key="srcLocation" prop="srcLocation" min-width="200px"
            :show-overflow-tooltip="true">
          </el-table-column>
          <el-table-column label="目标库位" align="center" key="targetLocation" prop="targetLocation" min-width="200px"
            :show-overflow-tooltip="true">
            <template slot-scope="scope">
                  <a href="javascript:void(0);"     >
                    {{(scope.row.targetLocation=='' || scope.row.targetLocation==null)?"请选择目标库位": scope.row.targetLocation}}
                  </a>
                </template>
          </el-table-column>

        </el-table>
      </el-form>
    </el-dialog>
     <!-- 新增页面添加物料按钮弹出框 -->
     <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>

      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check"
            :disabled="multiple2">确 定 </el-button>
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
      <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial1" height="300" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="50" align="center" :reserve-selection="true" fixed="left"/>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width = "150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"  min-width = "250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width = "150px"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存数量" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true" min-width = "100px">
          </el-table-column>
          <el-table-column label="原始库位" align="center" key="srcLocation" prop="srcLocation" width="200px"
            :show-overflow-tooltip="true">
          </el-table-column>
          <el-table-column label="目标库位" align="center" key="targetLocation" prop="targetLocation" width="200px"
            :show-overflow-tooltip="true">
          </el-table-column>
      </el-table>
      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="handleSelectionChangeMaterial" />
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

<script>
import { listMaterialTransfer, getMove, addMoveDelivery1,getMoveNo1,SelectionChangeMaterial,getjq,selectSrcLocationByStockMoveCode}from "@/api/system/stockManage/move";
import { listCustomerList} from "@/api/system/customer";
import { resolve } from "path";
import { selectAllByTemplateCode,selectMaterialTemplateAndCustomerCode} from "@/api/system/groupTemplate"
import { reject } from "q";
import {getStatistics } from "@/api/system/webSocket";
export default {
  name: "OldCellarReceipt",
  data() {
    return {
      billLoading: false,//生成过账单加载
      disabled:false,
      c:null,
      customerList:null,
      customerList1:null,
      addFlagIsShow1: true,
      loadingTable4: true,
      //添加物料成功之后禁用
      materialButten: true,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请单表格
      groupTemplateList: [],
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      total1:0,
      titlePickup:"",
      openPickup:false,
      materialList: [],
      // 非多个禁用
      multiple2: true,
      multiple1: true,
      multiple3: true,

      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 出库功能表格数据
      outList: [],
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      warehouseList: [],
      currentDataId: null,
      addFlag: false,
      dateRange: [],
      // 遮罩层
      loadingTable: true,
      loadingDetail: true,
      /////////////
      // 遮罩层
      loading: false,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 移库表表格数据
      moveList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        stockMoveCode: null,
        srcLocation: null,
        targetLocation: null,
        materialCode: null,
        moveType: null,
        refTableName: null,
        refTableCode: null,
        moveUserid: null,
        moveTime: null,
        status:8,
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
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      queryParams1: {
        pageNum: 1,
        pageSize: 10,
        orderType: null,
        createTime: null,
        updateTime: null,
        saleOrderCode: null,
        pickupCode: null,
        status: 0,
        materialCode:null,
        warehouseName:null,
        srcLocation:null,
        srcLocation22:null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: { moveTime: [
          { required: true, message: "请选择移库时间", trigger: "blur" }
        ],
        customerCode: [
          { required: true, message: "请选择包材商", trigger: "blur" }
        ],
        customerCode1: [
          { required: true, message: "请选择酒企", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    // this.getList();
  },
  methods: {
    getrowkeys(row) {
        return row.id
    },
    getrowkeys1(row) {
      return row.id
    },
    /** 查询移库表列表 */
    getList() {
      this.loading = true;
      listMaterialTransfer(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.moveList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
     this.multiple3=true;
      this.open = false;
      this.materialButten = true;
      this.reset();
    },
    cancel1() {
      this.openPickup=false;
      this.queryParams1.warehouseName = "";
      this.queryParams1.pageNum = 1;
    },

    cancelGroupTemplate() {
      this.openGroupTemplate = false;
      this.queryParamsGroupTemplate.templateTitle =  "";
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        stockMoveCode: null,
        moveType: null,
        refTableName: null,
        refTableCode: null,
        moveUserid: null,
        moveTime: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        moveList1:[],
        multipleSelection:[],
        multipleSelection1:[],
        multipleSelection2:[],
        multipleSelection3:[],
        srcLocation:null,
        targetLocation:null,
        customerCode:null,
        customerCode1:null,
         //物料模板添加选中的数据
         templateList: [],
         packingMaterialAssemblyCode:null,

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
    //resetQueryGroupTemplate 重置新增表格按钮操作
    resetQueryGroupTemplate(){
      this.queryParamsGroupTemplate.templateTitle = "";
      this.handleQueryGroupTemplate();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
        //新增页面添加物料模板多选框
        handGroupTemPlate(val){
      this.form.multipleSelection3 = val;
    },
        /** 新增按钮操作 */
     handleAdd() {
      this.disabled=false;
      this.addFlag = true;
      this.addFlagIsShow1 = true;
      this.reset();
      this.open = true;
      this.title = "生成包材商到今世缘过账单";
      this.handgetMoveNo();
      this.loadingDetail = true;
      this.loadingDetail = false;
      this.getCustomerList();
    },

    //新增页面的所有方法
    //回显下一个会生成的订单编号和制单人
    handgetMoveNo() {
      this.form.stockMoveCode = '自动生成'
      // getMoveNo1().then(response => {
      //   this.form.stockMoveCode = response.data.stockMoveCode;
      //   this.form.createBy = response.data.createBy;
      // });
    },
    //新增页面添加物料操作按钮
    handleAddMaterial() {
    this.handleSelectionChangeMaterial();

    },

    //新增页面添加物料模板操作按钮
    AddGroupTemplate() {
      this.disabled = false
      this.openGroupTemplate = true;
      this.titleGroupTemplate = "添加组件";
      this.handleQueryGroupTemplate();
    },
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.moveList1.filter((v) => this.form.multipleSelection.every((val) => val.materialCode != v.materialCode));
      // this.$modal.msgSuccess("删除成功");
      this.form.moveList1 = newArr;
      this.loadingDetail = false;
      this.materialButten = false;
    },
        //新增页面表格数据多选框内容
        handMaterial(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },

       //查询客户名称
       getCustomerList(){
      listCustomerList().then(response => {
        let c=[];
        let d =[];
        for(let a =0; a<response.data.length;a++){
          response.data[a].customerCode="("+response.data[a].customerCode+")"+response.data[a].customerName;
          if( response.data[a].customerType=="bcs"){
             c.push(response.data[a]);
          }else if(response.data[a].customerType=="jc"){
            d.push(response.data[a]);
          }
        }
          this.customerList=c;
          this.customerList1=d;
      });
    },
    //现存货地点和目标存货地点必须都有值才可以去选择物料
    getmultiple3(){
      let a=this.form.customerCode;
      let b=this.form.customerCode1;
       if(a!=''&&a!=null &&b!=''&&b!=null){
          this.multiple3=false;
          this.materialButten =false;
        }else{
          this.multiple3=true;
          this.materialButten =true;
        }
        if(this.form.moveList1.length!=0){
          this.form.moveList1=[];
        }

    },




/////////////////
//新增页面添加物料按钮所有方法
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })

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


     /**新增页面添加物料模板按钮表格确定按钮 */
     submitFormGroupTemplate(){
            if(!this.validateTableDataTow()){
        return;
      }
      if(!this.validateTableDatafo()){
        return;
      }
      else{
        selectMaterialTemplateAndCustomerCode(this.form).then(response => {
          this.form.moveList1 = response.data
          for(let k = 0;k<response.data.length;k++){
        this.$set(this.form.moveList1[k], 'moveNum',  response.data[k].materialNum)
        this.$set(this.form.moveList1[k], 'stockNum', response.data[k].stockNum)
          }
          this.$set(this.form, 'packingMaterialAssemblyCode', this.form.multipleSelection3[0].templateCode )
          this.openGroupTemplate = false;
          this.materialButten =  true;
      });
      // this.$modal.msgSuccess("添加物料成功");
    }

    },


    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      for (var i = 0; i < this.form.multipleSelection1.length; i++) {
        this.form.moveList1.push(this.form.multipleSelection1[i]);
      }
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection1 = [];
      // this.$modal.msgSuccess("添加物料成功");
      this.openMaterial = false;
        console.log(this.form.moveList1)
    },
    one(){
      let a = this.form.customerCode1;
      let index = null;
      for (var i = 0; i < this.form.customerCode1.length; i++) {
        if (this.form.customerCode1[i] == ')') {
          index = i;
          break;
        }
      }
      this.form.customerCode1 = this.form.customerCode1.slice(1, index)
      let self_ = this
      let ddd = getjq(this.form).then(response => {
        this.form.customerCode1 = a;
        if (response.data.length == 0) {
          this.$modal.msgError("操作失败,请为酒企绑定库位");
          return reject('failure');
        }else{
          for (let d = 0; d < this.materialList.length; d++) {
            self_.$set(self_.materialList[d],"targetLocation",response.data[0].topName + "/" + response.data[0].parentName + "(" + response.data[0].warehouseName + ")")
          }
          this.openMaterial = true;
          this.titleMaterial = "添加物料";
          return resolve('success');
        }
      });
      return ddd;
    },
    //新增添加物料功能点击确定物料的时候自动填充酒企绑定的库位 没有就提示
    getjq1() {
      this.one().then(res=>{

        console.log("OK === "+res);
      }).catch(err=>{
        console.log("ERR === "+err);

      });
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      var ids = [];
      for (var i = 0; i < this.form.moveList1.length; i++) {
        ids.push(this.form.moveList1[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      let index = null;
            for (var i = 0; i < this.form.customerCode.length; i++) {
              if (this.form.customerCode[i] == ')') {
                index = i;
              }
            }
      this.queryParamsMaterialCode.customerCode=this.form.customerCode.slice(1, index)
      this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        for(let a =0;a<response.rows.length;a++){
          this.materialList[a].stockNum=response.rows[a].stockNum;
          this.materialList[a].srcLocation=response.rows[a].topName+"/"+response.rows[a].parentName+"("  +response.rows[a].stockLocation+")";
        }
        this.getjq1();
        this.totalMaterial = response.total;
        this.loadingTable = false;
      });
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
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial1(selection) {
      this.form.multipleSelection1 = selection;
      this.multiple2 = !selection.length
    },



       /** 验证添加物料按钮表格数据完整性 */
       validateTableData() {
        if(this.form.moveList1.length==0){
          this.$modal.msgError("请添加物料数据");
          return false;
        }
      for (var i = 0; i < this.form.moveList1.length; i++) {
        if (this.form.moveList1[i].moveNum == null || this.form.moveList1[i].moveNum == '') {
          this.$modal.msgError("操作失败，请填写移库数量");
          return false;
        }
        if(this.form.moveList1[i].targetLocation == null || this.form.moveList1[i].targetLocation == ''){
          this.$modal.msgError("操作失败，请选择目标库位");
          return false;
        }

        if(parseInt(this.form.moveList1[i].moveNum)>parseInt(this.form.moveList1[i].stockNum )  ){
          this.$modal.msgError("操作失败，移库数量大于库存数量");
          return false;
        }
        let index1 = null;
        let index2 = null;
        for (var j = 0; j < this.form.moveList1[i].srcLocation.length; j++) {
        if ( this.form.moveList1[i].srcLocation[j] == ')') {
          index2 = j;
        }
        if ( this.form.moveList1[i].srcLocation[j] == '(') {
          index1 = j;
        }
      }
      this.form.moveList1[i].srcLocation= this.form.moveList1[i].srcLocation.slice(index1+1, index2);

      let idex1 = null;
        let idex2 = null;
        for (var c = 0; c< this.form.moveList1[i].targetLocation.length; c++) {
        if ( this.form.moveList1[i].targetLocation[c] == ')') {
          idex2 = c;
        }
        if ( this.form.moveList1[i].targetLocation[c] == '(') {
          idex1 = c;
        }
      }
      this.form.moveList1[i].targetLocation= this.form.moveList1[i].targetLocation.slice(idex1+1, idex2);
      }
      return true;
    },


    /** 修改按钮操作 */
     handleUpdate(row) {
      this.disabled=true;
      this.addFlagIsShow1 = false;
      this.reset();
      this.addFlag = false;
      const id = row.id || this.ids
      this.open = true;
      this.title = "包材商到今世缘过账单详情";
      getMove(id).then(response => {
        this.form = response.data;
        this.form.materialCode1 = row.materialCode1;
        this.form.materialName1 = row.materialName1;
        this.loadingDetail = true;

        for(let a =0;a< response.data.tbStockMoveDetail.length;a++){
            response.data.tbStockMoveDetail[a].targetLocation =response.data.tbStockMoveDetail[a].tarTopName+"/"+response.data.tbStockMoveDetail[a].tarParentName+"("+response.data.tbStockMoveDetail[a].targetLocation+")"
            response.data.tbStockMoveDetail[a].srcLocation =response.data.tbStockMoveDetail[a].srcTopName+"/"+response.data.tbStockMoveDetail[a].srcParentName+"("+response.data.tbStockMoveDetail[a].srcLocation+")"
          }
        this.form.warehouseName=response.data.tbStockMoveDetail[0].srcTopName;
        this.form.warehouseName1=response.data.tbStockMoveDetail[0].tarTopName;
        this.form.moveList1 = response.data.tbStockMoveDetail;
        this.loadingDetail = false;
        selectSrcLocationByStockMoveCode(this.form.stockMoveCode).then(response =>{
        this.form.customerCode = '('+response.data[0].customerCode+')'+response.data[0].customerName;
        this.form.customerCode1 = '('+response.data[0].customerCode1+')'+response.data[0].customerName2;
      });
      });

    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            this.billLoading = true;
            updateMove(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              // this.getList();
              this.billLoading = false;
              getStatistics().then(response => {
		      	  });
            }).catch(err=>{
              this.billLoading = false;
            });
          } else {
            if (!this.validateTableData()) {
              return;
            }
            this.billLoading = true;
            addMoveDelivery1(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              // this.getList();
              this.billLoading = false;
              getStatistics().then(response => {
		      	  });

            }).catch(err=>{
              this.open = false;
              this.billLoading = false;
            });
          }
        }
      });
    },

    /** 导出按钮操作 */
    handleExport() {
      this.download('system/stockMove/move/exportBcsToLj', {
        ...this.queryParams
      }, `包材商到今世缘_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
