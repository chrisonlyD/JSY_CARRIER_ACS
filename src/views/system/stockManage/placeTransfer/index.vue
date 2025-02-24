<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="60px">
      <el-form-item label="过账凭证" prop="stockMoveCode" >
        <el-input
          v-model="queryParams.stockMoveCode"
          placeholder="转移过账NO"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 140px"
        />
      </el-form-item>
      <el-form-item label="移库原因" prop="placeTransferType">
        <el-select style="width: 140px"
                   :disabled="disabled"
                   clearable
                   v-model="queryParams.placeTransferType"
                   placeholder="请选择移库原因"
                   @keyup.enter.native="handleQuery"
        >
          <el-option
            v-for="dict in dict.type.tb_place_transfer_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="原始库位" prop="srcLocation">
        <el-input
          v-model="queryParams.srcLocation"
          placeholder="原始库位"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 140px"
        />
      </el-form-item>
      <el-form-item label="目标库位" prop="targetLocation">
        <el-input
          v-model="queryParams.targetLocation"
          placeholder="目标库位"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 140px"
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
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="moveList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center"   :show-overflow-tooltip="true"/> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="过账凭证" align="center" prop="stockMoveCode"  :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.stockMoveCode }}</a>
        </template>
        </el-table-column>
      <el-table-column label="原始库位" align="center" prop="srcLocation"  :show-overflow-tooltip="true">
        <template slot-scope="scope">
          {{ scope.row.srcLocation +'/' + scope.row.srcLocationCn }}
        </template>
      </el-table-column>
      <el-table-column label="目标库位" align="center" prop="targetLocation"  :show-overflow-tooltip="true">
      <template slot-scope="scope">
        {{ (scope.row.targetLocation==null ? '共丰': scope.row.targetLocation) +'/' + (scope.row.targetLocationCn==null ? '共丰': scope.row.targetLocationCn) }}
      </template>
      </el-table-column>
      <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
            :show-overflow-tooltip="true" />
      <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"
        :show-overflow-tooltip="true" />
      <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"
        :show-overflow-tooltip="true" />
      <el-table-column label="移库数量" align="center" key="moveNum" prop="moveNum" width="120"
        :show-overflow-tooltip="true" />
      <el-table-column label="移库原因" align="center" key="placeTransferType" prop="placeTransferType" width="120"
        :show-overflow-tooltip="true" >
        <template slot-scope="scope">
          <div v-for="dict in dict.type.tb_place_transfer_type" :key="dict.value" v-if="scope.row.placeTransferType == dict.value">
            {{dict.label}}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="移库时间" align="center" prop="moveTime" width="180" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.moveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="移库人" align="center" prop="createBy"  :show-overflow-tooltip="true"/>
      <el-table-column label="制单时间" align="center" prop="createTime"  :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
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

    <!-- 添加或修改移库表对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">生成地点移库过账单</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="移库单NO" prop="stockMoveCode" label-width="120px">
              <el-input v-model="form.stockMoveCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="移库原因" prop="placeTransferType" label-width="120px">
<!--              <el-input v-model="form.createBy" disabled style="width:100%" />-->
              <el-select style="width: 100%"
                         :disabled="disabled"
                         v-model="form.placeTransferType"
                         placeholder="请选择移库原因"
              >
                <el-option
                  v-for="dict in dict.type.tb_place_transfer_type"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="现存货地点" prop="warehouseName" label-width="120px" >
              <el-select v-model="form.warehouseName" clearable placeholder="请选择现存货地点" filterable style="width:100%" @change="getmultiple3"  @click.native="warehouseNameListContrastwarehouseNameList1" :disabled="disabled">
                <el-option v-for="(item,index) in warehouseNameList" :label="item.warehouseName" :key="item.warehouseName" :value="item.warehouseName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目的存货地点 " prop="warehouseName1" label-width="120px" >
              <el-select v-model="form.warehouseName1" clearable placeholder="请选择目的存货地点" filterable style="width:100%" @change="getmultiple3"  @click.native="warehouseNameListContrastwarehouseNameList1" :disabled="disabled">
                <el-option v-for="(item) in warehouseNameList1" :label="item.warehouseName" :key="item.warehouseName" :value="item.warehouseName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="移库日期" prop="moveTime" label-width="120px">
              <el-date-picker clearable v-model="form.moveTime" type="date" value-format="yyyy-MM-dd" :disabled="disabled"
                placeholder="请选择移库日期" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述" prop="remark" label-width="120px">
              <el-input v-model="form.remark" placeholder="请输入内容" resize="none" style="width:100%" :disabled="disabled"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini" v-if="addFlag"
              @click="handleAddMaterial"  :disabled="multiple3">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()" v-if="addFlag"
              :disabled="multiple1">删除物料</el-button>
            <el-divider style="margin: 0px;" v-if="addFlag"></el-divider>
          </el-col>
        </el-row>
        <el-table border :data="form.moveList1" v-loading="loadingDetail" height="300" @selection-change="handMaterial" :row-key="getrowkeys"  ref="table" >
          <el-table-column type="selection" label="序号" width="50" align="center" :reserve-selection="true"/>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"  width="200"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true" v-if="addFlag" width="100">
          </el-table-column>
          <el-table-column label="移库数量" align="center" key="moveNum" prop="moveNum" :show-overflow-tooltip="true"  width="100">
            <template slot-scope="scope">
              <el-input v-model="scope.row.moveNum" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')" :disabled="disabled"
                placeholder="请输入整数" maxLength = '10' required />
            </template>
          </el-table-column>
          <el-table-column label="原始库位" align="center" key="srcLocation" prop="srcLocation" width="250px"
            :show-overflow-tooltip="true">
          </el-table-column>
          <el-table-column label="目标库位" align="center" key="targetLocation" prop="targetLocation" width="250px"
            :show-overflow-tooltip="true">
            <template slot-scope="scope">
                  <a href="javascript:void(0);" @click="handleAddCustomer(scope.$index, scope.row)" style="font-style:italic;text-decoration:underline;"  v-if="addFlag" >
                    {{(scope.row.targetLocation=='' || scope.row.targetLocation==null)?"请选择目标库位": scope.row.targetLocation}}
                  </a>
                  <a href="javascript:void(0);"     v-if="!addFlag">
                    {{(scope.row.targetLocation=='' || scope.row.targetLocation==null)?"请选择目标库位": scope.row.targetLocation}}
                  </a>
                </template>
          </el-table-column>

        </el-table>
      </el-form>
    </el-dialog>
     <!-- 新增页面添加物料按钮弹出框 -->
     <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="60%" append-to-body align="center"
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
      <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial1" height="520" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="50" align="center" :reserve-selection="true"/>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" width="300"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存数量" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true"  >
          </el-table-column>
          <el-table-column label="原始库位" align="center" key="srcLocation" prop="srcLocation" width="300px"
            :show-overflow-tooltip="true">
          </el-table-column>
      </el-table>
      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="handleSelectionChangeMaterial" />
    </el-dialog>
     <!-- 库位弹出库 -->
     <el-dialog center :title="titlePickup" :visible.sync="openPickup" width="50%" append-to-body align="center" :close-on-click-modal="false" @close="cancel1" @submit.native.prevent>
      <el-form :model="queryParams1" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item>
              <el-button type="primary" size="mini" @click="submitFormWarehouse"  icon="el-icon-circle-check"  :disabled="multiple4">确 定</el-button>
            </el-form-item>
            <el-form-item label="物料名称:" prop="warehouseName" label-width="120px">
          <el-input v-model="queryParams1.warehouseName" placeholder="上级仓库名称/仓库名称/库位编号" clearable
            @keyup.enter.native="handleQueryMaterial1" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial1">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial1">重置</el-button>
        </el-form-item>
            </el-form>
    <el-table  :data="warehouseList"   @selection-change="handleSelectionChange1" height="550" ref="tableDataRefs"  >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="上级仓库名称" align="center" prop="topName" />
      <el-table-column label="仓库名称" align="center" prop="parentName" >
        </el-table-column>
        <el-table-column label="库位编号" align="center" prop="warehouseName" >
      </el-table-column>
    </el-table>
    <pagination
      v-show="total1>0"
      :total="total1"
      :page.sync="queryParams1.pageNum"
      :limit.sync="queryParams1.pageSize"
      @pagination="listWarehouse11"
    />
  </el-dialog>
  </div>
</template>
<style lang="scss" scoped>
::v-deep .el-table__header-wrapper .el-checkbox {
  display: none;
}
</style>
<script>
import { listMaterialTransfer, getMove, addMove,getMoveNo,SelectionChangeMaterial,liststock}from "@/api/system/stockManage/move";
import { listWarehouseNoPage} from "@/api/system/warehouse";
import {getStatistics } from "@/api/system/webSocket";
export default {
  name: "PlaceTransfer",
  dicts: ['tb_place_transfer_type'],
  data() {
    return {
      disabled:false,
      c:null,
      dis:false,
      warehouseNameList:null,
      warehouseNameList1:null,
      total1:0,
      titlePickup:"",
      openPickup:false,
      materialList: [],
      // 非多个禁用
      multiple2: true,
      multiple1: true,
      multiple3: true,
      multiple4: true,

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
      loading: true,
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
        placeTransferType: null,
        srcLocation: null,
        targetLocation: null,
        moveType: null,
        refTableName: null,
        refTableCode: null,
        moveUserid: null,
        moveTime: null,
        status:1,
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
      rules: {
        moveTime: [
          { required: true, message: "请选择移库时间", trigger: "blur" }
        ],
        placeTransferType: [
          { required: true, message: "请选择移库原因", trigger: "blur" }
        ],
        warehouseName: [
          { required: true, message: "请选择现存货地点", trigger: "blur" }
        ],
        warehouseName1: [
          { required: true, message: "请选择目的存货地点", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  destroyed() {
    this.dis = true;
  },
  methods: {
    getrowkeys(row) {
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
      this.open = false;
      this.reset();
    },
    cancel1() {
      this.openPickup=false;
      this.queryParams1.warehouseName = "";
      this.queryParams1.pageNum = 1;
      this.multiple4=true;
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
        srcLocation:null,
        targetLocation:null,
        warehouseName:null,
        warehouseName1:null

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
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
        /** 新增按钮操作 */
     handleAdd() {
      this.disabled=false;
      this.addFlag = true;
      this.reset();
      this.open = true;
      this.title = "生成库存移库过账单";
      this.handgetMoveNo();
      this.loadingDetail = true;
      this.loadingDetail = false;
      this.getWarehouseNameList();
    },

    //新增页面的所有方法
    //回显下一个会生成的订单编号和制单人
    handgetMoveNo() {
      this.form.stockMoveCode = '自动生成'
      // getMoveNo().then(response => {
      //   this.form.stockMoveCode = response.data.stockMoveCode;
      //   this.form.createBy = response.data.createBy;
      // });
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
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.moveList1.filter((v) => this.form.multipleSelection.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("删除成功");
      this.form.moveList1 = newArr;
      this.loadingDetail = false;
    },
        //新增页面表格数据多选框内容
        handMaterial(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },
    //查询所有仓库库房名称
    getWarehouseNameList(){
      listWarehouseNoPage().then(response => {
          this.warehouseNameList=response.data;
          this.c=response.data;
          this.warehouseNameList1=response.data;
      });
    },
    //现存货地点和目标存货地点相互排除
    warehouseNameListContrastwarehouseNameList1(){
        let a=this.form.warehouseName1;
        this.warehouseNameList = this.c.filter(item => item.warehouseName != a)
        let b=this.form.warehouseName;
        this.warehouseNameList1 = this.c.filter(item => item.warehouseName != b)


    },
    //现存货地点和目标存货地点必须都有值才可以去选择物料
    getmultiple3(){
      let a=this.form.warehouseName1;
      let b=this.form.warehouseName;
       if(a!=''&&a!=null &&b!=''&&b!=null){
          this.multiple3=false;
        }else{
          this.multiple3=true;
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
    },

    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      for (var i = 0; i < this.form.multipleSelection1.length; i++) {
        this.form.moveList1.push(this.form.multipleSelection1[i]);
      }
      this.$modal.msgSuccess("添加物料成功");
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection1 = [];
      this.openMaterial = false;
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      var ids = [];
      for (var i = 0; i < this.form.moveList1.length; i++) {
        ids.push(this.form.moveList1[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      this.queryParamsMaterialCode.warehouseName=this.form.warehouseName;
      this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        for(let a =0;a<response.rows.length;a++){
          this.materialList[a].stockNum=response.rows[a].stockNum;
          this.materialList[a].srcLocation=response.rows[a].topName+"/"+response.rows[a].parentName+"("  +response.rows[a].stockLocation+")";
        }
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



/////////////////////////
//选择目标库位弹出库操作
 //新增页面选择目标仓库操作
 handleAddCustomer(index, row) {
      this.mRowIndex = index;
      this.openPickup = true;
      this.titlePickup = "选择库位";
      this.queryParams1.materialCode = row.materialCode;
      this.queryParams1.srcLocation22=row.srcLocation;
        let index1 = null;
        let index2 = null;
        for (var j = 0; j < row.srcLocation.length; j++) {
        if ( row.srcLocation[j] == ')') {
          index2 = j;
        }
        if ( row.srcLocation[j] == '(') {
          index1 = j;
        }
      }
      this.queryParams1.srcLocation = row.srcLocation.slice(index1+1, index2);
      this.queryParams1.warehouseName1=this.form.warehouseName1;
      this.listWarehouse11();
    },


   /** 查询仓库列表 */
   listWarehouse11() {
      liststock(this.queryParams1).then(response => {
        this.warehouseList =response.rows;
         this.total1 = response.total;
      });
    },

    //确定按钮
    submitFormWarehouse(){
      let a='';
        for(let j=0;j<this.form.moveList1.length;j++){
            if(this.form.moveList1[j].materialCode == this.queryParams1.materialCode && this.form.moveList1[j].srcLocation == this.queryParams1.srcLocation22 ){
              for(let i=0;i<this.form.multipleSelection2.length;i++){
               a= this.form.multipleSelection2[i].topName+"/"+this.form.multipleSelection2[i].parentName+"("  +this.form.multipleSelection2[i].warehouseName+")"
            }
         //实时刷新数据
         this.$set( this.form.moveList1[j], "targetLocation", a);
        }
      }
      this.openPickup=false;
    },

        // 多选框选中数据
        handleSelectionChange1(selection) {
           // 判断长度等于1 获取
           if (selection.length === 1) {
        this.form.multipleSelection2 = selection
      }
      if (selection.length > 1) {
        this.form.multipleSelection2 = selection
        // shift() 方法用于把数组的第一个元素从其中删除，并返回第一个元素的值。
        // 该方法不创建新数组，而是直接修改原有的 arrayObject。
        let del_row = selection.shift()
        // 其余的都不选中
        this.$refs.tableDataRefs.toggleRowSelection(del_row, false)
      }
      if(selection.length===0){
        this.multiple4=true;
      }else{
        this.multiple4=false;
      }
    },

  //查询新增页面添加物料按钮表格搜索
  handleQueryMaterial1() {
      this.queryParams1.pageNum = 1;
      this.listWarehouse11();
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial1() {
      this.queryParams1.warehouseName = "";
      this.handleQueryMaterial1();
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
      this.reset();
      this.addFlag = false;
      const id = row.id || this.ids
      this.open = true;
      this.title = "库存移库过账单详情";
      getMove(id).then(response => {
        this.form = response.data;
        this.loadingDetail = true;

        for(let a =0;a< response.data.tbStockMoveDetail.length;a++){
            response.data.tbStockMoveDetail[a].targetLocation =response.data.tbStockMoveDetail[a].tarTopName+"/"+response.data.tbStockMoveDetail[a].tarParentName+"("+response.data.tbStockMoveDetail[a].targetLocation+")"
            response.data.tbStockMoveDetail[a].srcLocation =response.data.tbStockMoveDetail[a].srcTopName+"/"+response.data.tbStockMoveDetail[a].srcParentName+"("+response.data.tbStockMoveDetail[a].srcLocation+")"
          }
        this.form.placeTransferType = response.data.placeTransferType;
        this.form.warehouseName=response.data.tbStockMoveDetail[0].srcTopName;
        this.form.warehouseName1=response.data.tbStockMoveDetail[0].tarTopName;
        this.form.moveList1 = response.data.tbStockMoveDetail;
        this.loadingDetail = false;
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateMove(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		      	});
            });
          } else {
            if (!this.validateTableData()) {
              return;
            }
            addMove(this.form).then(response => {
              this.$modal.msgSuccess("生成成功");
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		      	});
            });
          }
        }
      });
    },

  }
};
</script>
