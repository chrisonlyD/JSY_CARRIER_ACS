<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm"  :rules="rules1"  size="small" :inline="true" v-show="showSearch" label-width="72px">
      <el-form-item label="物料名称/编号" prop="materialCode" label-width="150px">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="存货地点" prop="topName">
       <el-select v-model="queryParams.topName"  placeholder="请选择存货地点"  @change="getparentName()">
                <el-option v-for="(item) in topList1" :label="item" :key="item" :value="item"></el-option>
              </el-select>
      </el-form-item>
      <el-form-item label="存货库区" prop="stockAddress">
        <el-select v-model="queryParams.parentName" placeholder="请选择存货库区" clearable filterable>
          <el-option v-for="(item) in stockAddressList" :label="item.parentName" :key="item.parentName" :value="item.parentName" clearable></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery" :loading ="disOrde">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="excelMaterial"
        >导出</el-button>
      </el-form-item>
    </el-form>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="初期数量" prop="srcNum" label-width="120px">
              <el-input v-model="form.srcNum" placeholder="初期数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="入库数量" prop="operationNum1" label-width="120px">
              <el-input v-model="form.operationNum1" placeholder="入库数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="结存数量" prop="resultNum" label-width="120px">
              <el-input v-model="form.resultNum" placeholder="出库数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出库数量" prop="operationNum2" label-width="120px">
              <el-input v-model="form.operationNum2" placeholder="出库数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-table border :data="form.saleList" v-loading="loadingTable" :key="tableKey"  height="500">
              <el-table-column label="序号" align="center" type="index" />
              <el-table-column label="日期" align="center" key="createTimeYearMonthDay" prop="createTimeYearMonthDay" :show-overflow-tooltip="true"  min-width="120px"/>
              <el-table-column label="凭证" align="center" key="operationBillcode" prop="operationBillcode" :show-overflow-tooltip="true"  min-width="140px">
                <template slot-scope="scope">
                  <a href="javascript:void(0);" @click="showDetail(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.operationBillcode }}</a>
                </template>
              </el-table-column>
              <!-- <el-table-column label="当前数量" align="center" key="srcNum" prop="srcNum" :show-overflow-tooltip="true" min-width="40px"/> -->
              <el-table-column label="出入库操作类型" align="center" key="status" prop="status" :show-overflow-tooltip="true"  min-width="100px">
                <template v-slot="scope">
                  <span v-if="scope.row.status==1 ">入库</span>
                  <span v-if="scope.row.status==2 ">出库</span>
                  <span v-if="scope.row.status==3 ">移动出库</span>
                  <span v-if="scope.row.status==4 ">移动入库</span>
                </template>
              </el-table-column>
              <el-table-column label="操作（入）数" align="center" key="qty" prop="qty" :show-overflow-tooltip="true"  min-width="80px">
                <template v-slot="scope">
                  <span v-if="scope.row.status=='1' || scope.row.status=='4' ">{{ scope.row.qty }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作（出）数" align="center" key="qty" prop="qty" :show-overflow-tooltip="true"  min-width="80px">
                <template v-slot="scope">
                  <span v-if="scope.row.status=='2' || scope.row.status=='3' ">{{ scope.row.qty }}</span>
                </template>
              </el-table-column>
              <el-table-column label="结存数量" align="center" key="resultQty" prop="resultQty" :show-overflow-tooltip="true" min-width="80px"/>
              <!-- <el-table-column label="操作库区" align="center" key="stockAddress" prop="stockAddress" :show-overflow-tooltip="true"  min-width="60px"/> -->
              <el-table-column label="制单人" align="center" key="createBy" prop="createBy"  :show-overflow-tooltip="true" min-width="120px" />
              <el-table-column label="操作时间" align="center" key="createTime" prop="createTime"  :show-overflow-tooltip="true" min-width="120px" />
            </el-table>
            <pagination
              v-show="total>0"
              :total="total"
              :page.sync="queryParams.pageNum"
              :limit.sync="queryParams.pageSize"
              @pagination="getList"
            />
          </el-col>
        </el-row>
      </el-form>






    <!-- 添加或修改物料移动记录管理对话框 -->
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
<!--          <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>-->
<!--          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button>-->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="单据编号" prop="codeAll" label-width="120px">
              <el-input v-model="form.operationBillcode" placeholder="单据编号" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单据日期" prop="createTime" label-width="120px">
              <el-input v-model="form.createTime" placeholder="单据日期" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="公司编号" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" placeholder="公司编号" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公司名称" prop="customerName" label-width="120px">
              <el-input v-model="form.customerName" placeholder="公司名称" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="form.srcAddr != null">
          <el-col :span="12">
            <el-form-item label="发货地址" prop="srcAddr" label-width="120px">
              <el-input v-model="form.srcAddr" placeholder="公司编号" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收货地址" prop="destAddr" label-width="120px">
              <el-input v-model="form.destAddr" placeholder="公司名称" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>


        <el-row>
          <el-col :span="24">
            <el-form-item label="备注信息" prop="remarkMain" label-width="120px">
              <el-input v-model="remarkMain" placeholder="备注信息" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-table border :data="form.busiBillList" v-loading="loadingTable2" :key="tableKey2"  height="300">
              <el-table-column label="序号" align="center" type="index" />
              <el-table-column label="单据编号" align="center" key="codeAll" prop="codeAll" :show-overflow-tooltip="true"  min-width="70px"/>
              <el-table-column label="日期" align="center" key="createTime" prop="createTime" :show-overflow-tooltip="true"  min-width="50px"/>
              <el-table-column label="发货地址" align="center" key="srcAddr" prop="srcAddr" :show-overflow-tooltip="true" min-width="80px"/>
              <el-table-column label="收货地址" align="center" key="destAddr" prop="destAddr" :show-overflow-tooltip="true"  min-width="40px"/>
              <el-table-column label="物料编码" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="50px"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="数量" align="center" key="number" prop="number"  :show-overflow-tooltip="true" min-width="30px" />
            </el-table>
            <pagination
              v-show="total1>0"
              :total="total1"
              :page.sync="queryParamsSaleList.pageNum"
              :limit.sync="queryParamsSaleList.pageSize"
              @pagination="getHis"
            />

          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listCollectDay, getday,getOperationHistoryList,getHistorySaleList, delHistory, addHistory, updateHistory,getparentName } from "@/api/system/logistics/report/day";
import {getWarehouse11,getkc} from "@/api/system/warehouse";
import {getListAll , getParticularsByCodeAll} from "@/api/system/logistics/report/businessDocument";
export default {
  name: "MaterialDetailss",
  data() {
    return {
      disOrde: false,
      stockAddressList:[],
      topList1:['共丰泸州库房','包材商','泸州老窖'],
       // 库房数据
       kwList: [],
      //当前的History
      currentHistory: [],
      //修改界面，下面表格刷新key
      tableKey: 0,
      tableKey2: 0,
      //修改界面，下面表格加载转圈
      loadingTable:false,
      loadingTable2:false,
      // 日期范围
      dateRange: [],
      // 日期范围
      dateRange2: [],
      total1:0,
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
      // 物料移动记录管理表格数据
      historyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      //点击行的单据类型
      clickedBillType: null,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        topName: null,
        parentName: null,
        stockAddress:null,
        // 开始与结束日期的值
        dateRange: [],
        warehouseName:null
      },
      queryParamsSaleList: {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        operationLocation: null,
        // 开始与结束日期的值
        dateRange2: [],
        warehouseName:null,

        codeAll: null,
        billType: null
      },
      remarkMain: null,
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
        busiBillList:[]
      },
      // 表单校验
      rules: {
      },
      // 表单校验
      rules1: {
        materialCode: [
          { required: true, message: "请输入物料编码/名称", trigger: "blur" }
        ],
        topName: [
          { required: true, message: "请选择存货地点", trigger: "blur" }
        ],
      }
    };
  },
  created() {
   // this.getList();
  },
  methods: {
    /** 查询物料移动记录管理列表 */
    getList() {
      this.$refs["queryForm"].validate(valid => {
        if (valid) {
          this.reset();
          this.queryParams.stockAddress=this.queryParams.parentName;
          getday(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
            if(response.data.srcNum1==null || response.data.srcNum1==""){
              response.data.srcNum1=0;
            }
            if(response.data.resultNum==null || response.data.resultNum==""){
              response.data.resultNum=0;
            }
            if(response.data.srcNum==null || response.data.srcNum==""){
              response.data.srcNum=0;
            }
            if(response.data.resultNum1==null || response.data.resultNum1==""){
              response.data.resultNum1=0;
            }
            if(response.data.operationNum2==null || response.data.operationNum2==""){
              response.data.operationNum2=0;
            }
            if(response.data.operationNum1==null || response.data.operationNum1==""){
              response.data.operationNum1=0;
            }
            if(this.queryParams.stockAddress=="" || this.queryParams.stockAddress==null){
              this.$set(this.form, "srcNum", response.data.srcNum1);
              this.$set(this.form, "resultNum", response.data.resultNum1);
              this.$set(this.form, "operationNum2", response.data.operationNum2);
              this.$set(this.form, "operationNum1", response.data.operationNum1);
            }else{
              this.$set(this.form, "srcNum", response.data.srcNum);
              this.$set(this.form, "resultNum", response.data.resultNum);
              this.$set(this.form, "operationNum2", response.data.operationNum2);
              this.$set(this.form, "operationNum1", response.data.operationNum1);
            }
          }).catch(msgError =>{
            this.disOrde = false;
          });
          this.loadingTable = true;
          getOperationHistoryList(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
            this.form.saleList=response.rows;
            this.form.saleList.forEach((item,index)=>{
              if(item.stockAddress==null || item.stockAddress==""){
                item.srcNum = item.srcQtytotal ;
                item.resultNum = item.resultQtyTotal ;
              }
              /**
              if(item.status==1){
                item.status="物料入库";
              }
              if(item.status==4){
                item.status="物料移动入库";
              }
              if(item.status==2){
                item.status="物料出库";
              }
              if(item.status==3){
                item.status="物料移动出库";
              }
              **/
            });
            this.total = response.total;
            this.loadingTable = false;
        }).catch(msgError =>{
          this.disOrde = false;
          this.loadingTable = false;
        });
      }else{
        this.loadingTable = false;
      }
    })
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.form.srcAddr = null
      this.form.destAddr = null
      // this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        operationCode: null,
        operationTable: null,
        materialCode: null,
        srcNum: null,
        operationNum: null,
        resultNum: null,
        operationType: null,
        operationLocation: null,
        operationDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        warehouseName:null,
        materialName:null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.materialCode = this.queryParams.materialCode.trim()
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange = [];
      this.loadingTable = true;
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },

    /** 导出按钮操作 */
    excelMaterial() {
      this.queryParams.stockAddress=this.queryParams.parentName;
      this.download('/system/day/exportMaterialDetails', this.addDateRange(this.queryParams, this.dateRange), `物料明细查询_${new Date().getTime()}.xlsx`)
    },

    //仓库树
   getWarehouse() {
      getWarehouse11(this.queryParams).then(response => {
        let arr=[];
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName=='共丰泸州库房'){
                arr.push(response.rows[a]);
            }
        }
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName=='泸州老窖'){
                arr.push(response.rows[a]);
            }
        }
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName!='泸州老窖' && response.rows[a].warehouseName!='共丰泸州库房' ){
                arr.push(response.rows[a]);
            }
        }
        this.kwList = this.handleTree(arr, "id");
      });
    },
    //库存地点下拉列表
    getkc(){
      getkc(this.queryParamsSaleList).then(response => {
        this.stockAddressList= response.rows;
      });
    },
    //库存地点下拉列表
    getparentName(){
        this.queryParams.parentName = null;
        this.queryParams.stockAddress=null;
        if(this.queryParams.topName==null || this.queryParams.topName==''){
          this.stockAddressList= [];
          return ;
        }
        getparentName(this.queryParams).then(response => {
         this.stockAddressList= response.data;
      });
    },




    getBillType(billCode) {
      let thisQueryParams = {
        pageNum: 1,
        pageSize: 10,
        codeAll: billCode
      };
      // return getListAll(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
      return getListAll(thisQueryParams).then(response => {
        let billFormList = response.rows;
        if(billFormList != null && billFormList.length > 0){
          this.clickedBillType = billFormList[0].billType;
        }else{
          this.clickedBillType = null;
        }
      }).catch(msgError =>{
        this.clickedBillType = null;
      })
    },
    async showDetail(row) {
      await this.getBillType(row.operationBillcode);
      if(this.clickedBillType == null || this.clickedBillType.trim() == ""){
        this.$modal.msgError("查询凭证明细失败，联系管理员");
        return ;
      }
      this.form.createTime = row.createTime;
      this.form.operationBillcode = row.operationBillcode;
      this.queryParamsSaleList.codeAll = row.operationBillcode;
      this.queryParamsSaleList.billType = this.clickedBillType;
      getParticularsByCodeAll(this.addDateRange(this.queryParamsSaleList, this.dateRange2)).then(response => {

        if(response.rows[0].srcAddrCode != null){
          if(response.rows[0].srcAddrName != null){
            this.form.srcAddr = response.rows[0].srcAddrCode+'/'+response.rows[0].srcAddrName
          }else{
            this.form.srcAddr = response.rows[0].srcAddrCode
          }
          if(response.rows[0].destAddrName != null){
            this.form.destAddr = response.rows[0].destAddrCode+'/'+response.rows[0].destAddrName
          }else{
            this.form.destAddr = response.rows[0].destAddrCode
          }

        }
        this.form.customerCode = response.rows[0].customerCode;
        this.form.customerName = response.rows[0].customerName;
        this.form.busiBillList = response.rows;
        // 遍历设置每条数据的发货与到货地址
        this.form.busiBillList.forEach(item => {
          item.srcAddr = item.srcAddrName === null ? item.srcAddrCode : item.srcAddrName + '/' + item.srcAddrCode;
          item.destAddr = item.destAddrName === null ? item.destAddrCode : item.destAddrName + '/' + item.destAddrCode;
        })
        this.remarkMain = response.rows[0].remarkMain;
        this.total1 = response.total;
        this.open = true;
        this.title = "单据详细信息";
      });
      this.loadingTable2 = false;
    },
    getHis(){
      getHistorySaleList(this.addDateRange(this.queryParamsSaleList, this.dateRange2)).then(response => {
        this.form.busiBillList = response.rows;
        this.total1 = response.total;
        if (this.form.busiBillList !=null){
          for (let i = 0; i <this.form.busiBillList.length ; i++) {
            if (this.form.busiBillList[i].operationType ==1){
              this.form.busiBillList[i].operationType = "物料入库";
            }
            if (this.form.busiBillList[i].operationType ==2){
              this.form.busiBillList[i].operationType = "物料出库";
            }
            if (this.form.busiBillList[i].operationType ==3){
              this.form.busiBillList[i].operationType = "移动出库";
            }
            if (this.form.busiBillList[i].operationType ==4){
              this.form.busiBillList[i].operationType = "移动入库";
            }
          }
        }
        this.loadingTable2 = false;
        this.tableKey2 = Math.random();
      });
    },

  }
};
</script>
